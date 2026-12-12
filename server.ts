import express, { Request, Response } from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import multer from 'multer';
import dotenv from 'dotenv';
import crypto from 'crypto';
import { GoogleGenAI } from '@google/genai';

import { initializeApp, cert } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

import {
  productRepository,
  ServerProduct,
} from './src/server/productRepository';

dotenv.config();

/* =========================================================
 * FIREBASE ADMIN SDK
 * ========================================================= */

const firebaseProjectId =
  process.env.FIREBASE_PROJECT_ID?.trim();

const firebaseClientEmail =
  process.env.FIREBASE_CLIENT_EMAIL?.trim();

const firebasePrivateKey =
  process.env.FIREBASE_PRIVATE_KEY
    ?.replace(/\\n/g, '\n')
    .trim();

let firebaseAdminReady = false;

if (
  firebaseProjectId &&
  firebaseClientEmail &&
  firebasePrivateKey
) {
  try {
    initializeApp({
      credential: cert({
        projectId: firebaseProjectId,
        clientEmail: firebaseClientEmail,
        privateKey: firebasePrivateKey,
      }),
    });

    firebaseAdminReady = true;

    console.log(
      '[AirSpace AI] Firebase Admin SDK initialized successfully.'
    );

    console.log(
      '[AirSpace AI] Firebase Project:',
      firebaseProjectId
    );
  } catch (error) {
    console.error(
      '[AirSpace AI] Firebase Admin initialization failed:',
      error
    );
  }
} else {
  console.error(
    '[AirSpace AI] Firebase Admin credentials are missing.'
  );

  console.error(
    '[AirSpace AI] Required environment variables:'
  );

  console.error(
    'FIREBASE_PROJECT_ID'
  );

  console.error(
    'FIREBASE_CLIENT_EMAIL'
  );

  console.error(
    'FIREBASE_PRIVATE_KEY'
  );
}

/* =========================================================
 * EXPRESS APP
 * ========================================================= */

const app = express();

const PORT =
  Number(process.env.PORT) || 3000;

const isProd =
  process.env.NODE_ENV === 'production';

/* =========================================================
 * FILE UPLOAD
 * ========================================================= */

const upload = multer({
  storage: multer.memoryStorage(),

  limits: {
    fileSize: 25 * 1024 * 1024,
  },

  fileFilter: (_req, file, cb) => {
    const allowedMimeTypes = [
      'image/jpeg',
      'image/jpg',
      'image/png',
      'image/webp',
    ];

    if (
      allowedMimeTypes.includes(
        file.mimetype.toLowerCase()
      )
    ) {
      cb(null, true);
    } else {
      cb(
        new Error(
          'Please upload a valid JPG, JPEG, PNG or WEBP image.'
        )
      );
    }
  },
});

/* =========================================================
 * BODY PARSERS
 * ========================================================= */

app.use(
  express.json({
    limit: '50mb',
  })
);

app.use(
  express.urlencoded({
    extended: true,
    limit: '50mb',
  })
);

/* =========================================================
 * DESIGN SESSION STORE
 * ========================================================= */

interface StoredDesignSession {
  id: string;

  originalImageBase64: string;

  originalMimeType: string;

  currentImageBase64: string;

  currentMimeType: string;

  roomType: string;

  history: Array<{
    id: string;
    imageUrl: string;
    instruction: string;
    timestamp: string;
  }>;

  createdAt: string;
}

const designSessions =
  new Map<string, StoredDesignSession>();

/* =========================================================
 * GEMINI
 * ========================================================= */

function getGeminiClient(): GoogleGenAI | null {
  const apiKey =
    process.env.GEMINI_API_KEY;

  if (
    !apiKey ||
    apiKey === 'MY_GEMINI_API_KEY' ||
    apiKey.trim() === ''
  ) {
    return null;
  }

  return new GoogleGenAI({
    apiKey: apiKey.trim(),

    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

/* =========================================================
 * AI DESIGN GENERATION
 * ========================================================= */

app.post(
  '/api/design/generate',
  upload.single('image'),

  async (
    req: Request,
    res: Response
  ): Promise<void> => {
    try {
      const ai =
        getGeminiClient();

      if (!ai) {
        res.status(503).json({
          success: false,

          error:
            'AI image generation is not configured yet.',

          code:
            'AI_GENERATION_NOT_CONFIGURED',
        });

        return;
      }

      if (!req.file) {
        res.status(400).json({
          success: false,

          error:
            'Please upload a valid JPG, JPEG, PNG or WEBP image.',
        });

        return;
      }

      const roomType = (
        req.body.roomType ||
        'room'
      ).toString();

      const userPrompt = (
        req.body.designPrompt ||
        ''
      )
        .toString()
        .trim();

      const base64ImageData =
        req.file.buffer.toString(
          'base64'
        );

      const mimeType =
        req.file.mimetype ||
        'image/jpeg';

      const formattedRoomType =
        roomType
          .replace(/\_/g, ' ')
          .replace(
            /\b\w/g,
            (c: string) =>
              c.toUpperCase()
          );

      const prompt = `
Use the provided uploaded room photograph as the mandatory reference image.

Redesign THIS EXACT ROOM.

Preserve:

- room architecture
- walls
- windows
- doors
- floor
- ceiling
- proportions
- camera perspective
- room geometry

Do not generate a different room.

The selected room type is: ${formattedRoomType}

Redesign the existing room as a ${formattedRoomType}.

Add appropriate furniture, lighting, decor, plants,
materials and accessories while preserving the existing
architecture and perspective.

The result must look like the user's original room
after professional interior decoration.
${
  userPrompt
    ? `

Specific client styling requirements: ${userPrompt}`
    : ''
}
`;

      let generatedImageData:
        string | null = null;

      let generatedMimeType =
        'image/png';

      let designNotes = '';

      const candidateModels = [
        'gemini-3.1-flash-image',
        'gemini-3.1-flash-lite-image',
      ];

      let lastError:
        | Error
        | unknown = null;

      for (
        const model of candidateModels
      ) {
        try {
          console.log(
            `[AirSpace AI] Calling Gemini image generation with model: ${model} for roomType: ${formattedRoomType}`
          );

          const response =
            await ai.models.generateContent({
              model,

              contents: {
                parts: [
                  {
                    inlineData: {
                      data:
                        base64ImageData,

                      mimeType,
                    },
                  },

                  {
                    text: prompt,
                  },
                ],
              },
            });

          const parts =
            response.candidates?.[0]
              ?.content?.parts;

          if (
            parts &&
            parts.length > 0
          ) {
            for (
              const part of parts
            ) {
              if (
                part.inlineData &&
                part.inlineData.data
              ) {
                generatedImageData =
                  part.inlineData.data;

                generatedMimeType =
                  part.inlineData
                    .mimeType ||
                  'image/png';
              } else if (
                part.text
              ) {
                designNotes +=
                  part.text + ' ';
              }
            }
          }

          if (
            generatedImageData
          ) {
            console.log(
              `[AirSpace AI] Successfully generated room design with model: ${model}`
            );

            break;
          }
        } catch (err) {
          console.warn(
            `[AirSpace AI] Model ${model} failed, checking next model:`,
            err
          );

          lastError = err;
        }
      }

      if (
        !generatedImageData
      ) {
        console.error(
          '[AirSpace AI] Generation failed on all candidate models:',
          lastError
        );

        res.status(500).json({
          success: false,

          error:
            'Unable to generate the design.',

          details:
            lastError instanceof Error
              ? lastError.message
              : 'No image returned by model',
        });

        return;
      }

      const designId =
        'ds_' +
        Math.random()
          .toString(36)
          .substring(2, 11);

      const imageUrl =
        `data:${generatedMimeType};base64,` +
        generatedImageData;

      designSessions.set(
        designId,
        {
          id: designId,

          originalImageBase64:
            base64ImageData,

          originalMimeType:
            mimeType,

          currentImageBase64:
            generatedImageData,

          currentMimeType:
            generatedMimeType,

          roomType,

          history: [],

          createdAt:
            new Date().toISOString(),
        }
      );

      res.json({
        success: true,

        designId,

        imageUrl,

        roomType,

        designNotes:
          designNotes.trim() ||
          `Redesigned as a refined ${formattedRoomType} preserving original architecture.`,
      });
    } catch (
      error: unknown
    ) {
      console.error(
        '[AirSpace AI] Error in /api/design/generate:',
        error
      );

      res.status(500).json({
        success: false,

        error:
          'Unable to generate the design.',

        details:
          error instanceof Error
            ? error.message
            : 'Unknown server error',
      });
    }
  }
);

/* =========================================================
 * MODIFY DESIGN
 * ========================================================= */

app.post(
  '/api/design/:designId/modify',

  async (
    req: Request,
    res: Response
  ): Promise<void> => {
    try {
      const ai =
        getGeminiClient();

      if (!ai) {
        res.status(503).json({
          success: false,

          error:
            'AI image generation is not configured yet.',

          code:
            'AI_GENERATION_NOT_CONFIGURED',
        });

        return;
      }

      const { designId } =
        req.params;

      const {
        instruction,
        currentImage,
        roomType,
      } = req.body;

      if (
        !instruction ||
        typeof instruction !==
          'string' ||
        instruction.trim() === ''
      ) {
        res.status(400).json({
          success: false,

          error:
            'Please provide a modification instruction.',
        });

        return;
      }

      let sourceBase64 = '';

      let sourceMime =
        'image/png';

      const session =
        designSessions.get(
          designId
        );

      if (session) {
        sourceBase64 =
          session.currentImageBase64;

        sourceMime =
          session.currentMimeType;
      } else if (
        currentImage &&
        typeof currentImage ===
          'string' &&
        currentImage.includes(
          'base64,'
        )
      ) {
        const parts =
          currentImage.split(
            'base64,'
          );

        sourceBase64 =
          parts[1];

        const match =
          currentImage.match(
            /data:([^;]+);/
          );

        if (match) {
          sourceMime =
            match[1];
        }
      } else {
        res.status(404).json({
          success: false,

          error:
            'Design session not found. Please upload a room to start a new design.',
        });

        return;
      }

      const formattedRoomType = (
        roomType ||
        session?.roomType ||
        'room'
      )
        .replace(/\_/g, ' ')
        .replace(
          /\b\w/g,
          (c: string) =>
            c.toUpperCase()
        );

      const modifyPrompt = `
You are modifying the interior design of the room shown in the provided reference image.

Use the provided image as the mandatory reference.

Modify this existing room according to the following instruction:

"${instruction.trim()}"

Strictly preserve:

- The existing room architecture, camera angle, viewpoint, and perspective
- Room geometry, walls, ceiling, windows, doors, and floor layout
- All other elements of the room that are not asked to be modified

Apply only the requested change: "${instruction.trim()}".

The resulting image must look like the EXACT SAME ROOM with only the requested interior modification applied.

The room type is ${formattedRoomType}.
`;

      let generatedImageData:
        string | null = null;

      let generatedMimeType =
        'image/png';

      let responseText = '';

      const candidateModels = [
        'gemini-3.1-flash-image',
        'gemini-3.1-flash-lite-image',
      ];

      let lastError:
        | Error
        | unknown = null;

      for (
        const model of candidateModels
      ) {
        try {
          console.log(
            `[AirSpace AI] Calling Gemini modify with model: ${model} for instruction: "${instruction.trim()}"`
          );

          const response =
            await ai.models.generateContent({
              model,

              contents: {
                parts: [
                  {
                    inlineData: {
                      data:
                        sourceBase64,

                      mimeType:
                        sourceMime,
                    },
                  },

                  {
                    text:
                      modifyPrompt,
                  },
                ],
              },
            });

          const parts =
            response.candidates?.[0]
              ?.content?.parts;

          if (
            parts &&
            parts.length > 0
          ) {
            for (
              const part of parts
            ) {
              if (
                part.inlineData &&
                part.inlineData.data
              ) {
                generatedImageData =
                  part.inlineData.data;

                generatedMimeType =
                  part.inlineData
                    .mimeType ||
                  'image/png';
              } else if (
                part.text
              ) {
                responseText +=
                  part.text + ' ';
              }
            }
          }

          if (
            generatedImageData
          ) {
            console.log(
              `[AirSpace AI] Successfully modified room design with model: ${model}`
            );

            break;
          }
        } catch (err) {
          console.warn(
            `[AirSpace AI] Model ${model} modify failed:`,
            err
          );

          lastError = err;
        }
      }

      if (
        !generatedImageData
      ) {
        console.error(
          '[AirSpace AI] Modify failed on all candidate models:',
          lastError
        );

        res.status(500).json({
          success: false,

          error:
            'Unable to modify the design.',

          details:
            lastError instanceof Error
              ? lastError.message
              : 'No image returned by model',
        });

        return;
      }

      const newImageUrl =
        `data:${generatedMimeType};base64,` +
        generatedImageData;

      if (session) {
        session.history.push({
          id:
            'hist_' +
            Date.now(),

          imageUrl:
            `data:${session.currentMimeType};base64,` +
            session.currentImageBase64,

          instruction:
            instruction.trim(),

          timestamp:
            new Date().toLocaleTimeString(
              [],
              {
                hour: '2-digit',
                minute: '2-digit',
              }
            ),
        });

        session.currentImageBase64 =
          generatedImageData;

        session.currentMimeType =
          generatedMimeType;
      }

      res.json({
        success: true,

        designId,

        imageUrl:
          newImageUrl,

        responseText:
          responseText.trim() ||
          `Applied modification: "${instruction.trim()}". The updated room layout preserves original architecture and perspective.`,
      });
    } catch (
      error: unknown
    ) {
      console.error(
        '[AirSpace AI] Error in /api/design/:designId/modify:',
        error
      );

      res.status(500).json({
        success: false,

        error:
          'Unable to modify the design.',

        details:
          error instanceof Error
            ? error.message
            : 'Unknown server error',
      });
    }
  }
);

/* =========================================================
 * CONFIG STATUS
 * ========================================================= */

app.get(
  '/api/config/status',
  (_req: Request, res: Response) => {
    const hasKey =
      !!process.env.GEMINI_API_KEY &&
      process.env.GEMINI_API_KEY !==
        'MY_GEMINI_API_KEY';

    res.json({
      success: true,

      geminiConfigured:
        hasKey,

      firebaseAdminConfigured:
        firebaseAdminReady,

      razorpayConfigured:
        isRazorpayConfigured(),

      razorpayKeyId:
        razorpayKeyId || null,

      model:
        'gemini-3.1-flash-image',
    });
  }
);

/* =========================================================
 * FIREBASE AUTHENTICATION
 * ========================================================= */

interface AuthenticatedRequest
  extends Request {
  userId: string;
}

/**
 * Verify Firebase ID token using
 * Firebase Admin SDK.
 */
async function verifyFirebaseToken(
  token: string
): Promise<string | null> {
  console.log(
    '[AirSpace AI] Starting Firebase token verification...'
  );

  if (
    !token ||
    typeof token !== 'string'
  ) {
    console.error(
      '[AirSpace AI] Token is missing or invalid.'
    );

    return null;
  }

  if (!firebaseAdminReady) {
    console.error(
      '[AirSpace AI] Firebase Admin SDK is not initialized.'
    );

    return null;
  }

  try {
    console.log(
      '[AirSpace AI] Token received:',
      !!token
    );

    console.log(
      '[AirSpace AI] Token length:',
      token.length
    );

    /*
     * true forces Firebase Admin SDK to check
     * revoked tokens as well.
     */
    const decodedToken =
      await getAuth().verifyIdToken(
        token,
        true
      );

    console.log(
      '[AirSpace AI] Firebase token verified successfully.'
    );

    console.log(
      '[AirSpace AI] Firebase UID:',
      decodedToken.uid
    );

    console.log(
      '[AirSpace AI] Firebase email:',
      decodedToken.email ||
        'No email'
    );

    console.log(
      '[AirSpace AI] Firebase project:',
      decodedToken.aud
    );

    if (
      decodedToken &&
      typeof decodedToken.uid ===
        'string' &&
      decodedToken.uid.trim()
    ) {
      return decodedToken.uid.trim();
    }

    console.error(
      '[AirSpace AI] Firebase token has no valid UID.'
    );

    return null;
  } catch (
    error: any
  ) {
    console.error(
      '[AirSpace AI] Firebase token verification FAILED.'
    );

    console.error(
      '[AirSpace AI] Error code:',
      error?.code
    );

    console.error(
      '[AirSpace AI] Error message:',
      error?.message
    );

    return null;
  }
}

/**
 * Authentication middleware.
 *
 * Protected API requests must contain:
 *
 * Authorization: Bearer <Firebase ID Token>
 */
async function authenticateUser(
  req: Request,
  res: Response,
  next: express.NextFunction
): Promise<void> {
  console.log(
    '\n[AirSpace AI] Checking authentication...'
  );

  if (!firebaseAdminReady) {
    console.error(
      '[AirSpace AI] Firebase Admin is NOT configured.'
    );

    res.status(503).json({
      success: false,

      error:
        'Firebase authentication is not configured on the server.',

      code:
        'FIREBASE_ADMIN_NOT_CONFIGURED',
    });

    return;
  }

  const authHeader =
    req.headers.authorization;

  console.log(
    '[AirSpace AI] Authorization header exists:',
    !!authHeader
  );

  if (
    !authHeader ||
    !authHeader.startsWith(
      'Bearer '
    )
  ) {
    console.error(
      '[AirSpace AI] Missing or invalid Authorization header.'
    );

    res.status(401).json({
      success: false,

      error:
        'Authentication required. Missing or invalid Bearer token.',
    });

    return;
  }

  const token =
    authHeader
      .substring(7)
      .trim();

  console.log(
    '[AirSpace AI] Token received:',
    !!token
  );

  if (!token) {
    console.error(
      '[AirSpace AI] Empty Firebase ID token.'
    );

    res.status(401).json({
      success: false,

      error:
        'Authentication required. Firebase ID token is missing.',
    });

    return;
  }

  try {
    const userId =
      await verifyFirebaseToken(
        token
      );

    if (!userId) {
      console.error(
        '[AirSpace AI] TOKEN VERIFICATION FAILED.'
      );

      res.status(401).json({
        success: false,

        error:
          'Invalid or expired Firebase authentication session. Please sign in again.',

        code:
          'INVALID_FIREBASE_TOKEN',
      });

      return;
    }

    console.log(
      '[AirSpace AI] Authenticated Firebase UID:',
      userId
    );

    (
      req as AuthenticatedRequest
    ).userId = userId;

    next();
  } catch (
    error: any
  ) {
    console.error(
      '[AirSpace AI] Authentication middleware error:',
      error
    );

    res.status(401).json({
      success: false,

      error:
        'Unable to verify Firebase authentication.',

      code:
        'FIREBASE_AUTH_ERROR',
    });
  }
}

/* =========================================================
 * FURNITURE & PRODUCT CATALOGUE APIs
 * ========================================================= */

app.get(
  '/api/furniture',
  (req: Request, res: Response) => {
    try {
      const category =
        typeof req.query.category ===
        'string'
          ? req.query.category
          : undefined;

      const search =
        typeof req.query.search ===
        'string'
          ? req.query.search
          : undefined;

      const sort =
        typeof req.query.sort ===
        'string'
          ? (req.query.sort as any)
          : undefined;

      const minPrice =
        req.query.minPrice
          ? Number(
              req.query.minPrice
            )
          : undefined;

      const maxPrice =
        req.query.maxPrice
          ? Number(
              req.query.maxPrice
            )
          : undefined;

      const products =
        productRepository.getAll({
          category,
          search,
          sort,
          minPrice,
          maxPrice,
        });

      res.json({
        success: true,

        count:
          products.length,

        products,
      });
    } catch (
      error
    ) {
      res.status(500).json({
        success: false,

        error:
          'Failed to fetch furniture catalogue.',
      });
    }
  }
);

app.get(
  '/api/furniture/:id',
  (req: Request, res: Response) => {
    try {
      const product =
        productRepository.getById(
          req.params.id
        );

      if (!product) {
        res.status(404).json({
          success: false,

          error:
            'Product not found.',
        });

        return;
      }

      res.json({
        success: true,

        product,
      });
    } catch (
      error
    ) {
      res.status(500).json({
        success: false,

        error:
          'Failed to fetch product details.',
      });
    }
  }
);

/* =========================================================
 * CART
 * ========================================================= */

interface StoredCartItem {
  productId: string;
  quantity: number;
}

const userCarts =
  new Map<
    string,
    {
      items: StoredCartItem[];
      updatedAt: string;
    }
  >();

function buildCartResponse(
  userId: string
) {
  const cartRecord =
    userCarts.get(userId) || {
      items: [],

      updatedAt:
        new Date().toISOString(),
    };

  let subtotal = 0;

  const items: Array<{
    productId: string;
    quantity: number;
    price: number;
    product: ServerProduct;
  }> = [];

  for (
    const item of cartRecord.items
  ) {
    const product =
      productRepository.getById(
        item.productId
      );

    if (product) {
      const itemPrice =
        product.price;

      subtotal +=
        itemPrice *
        item.quantity;

      items.push({
        productId:
          item.productId,

        quantity:
          item.quantity,

        price:
          itemPrice,

        product,
      });
    }
  }

  const deliveryFee =
    items.length === 0
      ? 0
      : subtotal >= 10000
      ? 0
      : 999;

  const tax =
    items.length === 0
      ? 0
      : Math.round(
          subtotal * 0.18
        );

  const totalAmount =
    subtotal +
    deliveryFee +
    tax;

  return {
    userId,

    items,

    subtotal,

    deliveryFee,

    tax,

    totalAmount,

    updatedAt:
      cartRecord.updatedAt,
  };
}

app.get(
  '/api/cart',
  authenticateUser,

  (
    req: Request,
    res: Response
  ) => {
    const userId =
      (
        req as AuthenticatedRequest
      ).userId;

    const cart =
      buildCartResponse(
        userId
      );

    res.json({
      success: true,

      cart,
    });
  }
);

app.post(
  '/api/cart/items',
  authenticateUser,

  (
    req: Request,
    res: Response
  ) => {
    const userId =
      (
        req as AuthenticatedRequest
      ).userId;

    const {
      productId,
      quantity = 1,
    } = req.body;

    if (
      !productId ||
      typeof productId !==
        'string'
    ) {
      res.status(400).json({
        success: false,

        error:
          'Valid productId is required.',
      });

      return;
    }

    const numQuantity =
      Math.max(
        1,
        Number(quantity) || 1
      );

    const product =
      productRepository.getById(
        productId
      );

    if (!product) {
      res.status(404).json({
        success: false,

        error:
          'Product not found in catalogue.',
      });

      return;
    }

    let cart =
      userCarts.get(userId);

    if (!cart) {
      cart = {
        items: [],

        updatedAt:
          new Date().toISOString(),
      };

      userCarts.set(
        userId,
        cart
      );
    }

    const existing =
      cart.items.find(
        (i) =>
          i.productId ===
          productId
      );

    const currentQty =
      existing
        ? existing.quantity
        : 0;

    const targetQty =
      currentQty +
      numQuantity;

    if (
      targetQty >
      product.stock
    ) {
      res.status(400).json({
        success: false,

        error:
          `Cannot add more. Maximum available stock is ${product.stock} units (already have ${currentQty} in cart).`,

        availableStock:
          product.stock,
      });

      return;
    }

    if (existing) {
      existing.quantity =
        targetQty;
    } else {
      cart.items.push({
        productId,

        quantity:
          numQuantity,
      });
    }

    cart.updatedAt =
      new Date().toISOString();

    res.json({
      success: true,

      cart:
        buildCartResponse(
          userId
        ),
    });
  }
);

app.patch(
  '/api/cart/items/:productId',
  authenticateUser,

  (
    req: Request,
    res: Response
  ) => {
    const userId =
      (
        req as AuthenticatedRequest
      ).userId;

    const { productId } =
      req.params;

    const { quantity } =
      req.body;

    const numQuantity =
      Number(quantity);

    const cart =
      userCarts.get(userId);

    if (!cart) {
      res.json({
        success: true,

        cart:
          buildCartResponse(
            userId
          ),
      });

      return;
    }

    if (numQuantity <= 0) {
      cart.items =
        cart.items.filter(
          (i) =>
            i.productId !==
            productId
        );

      cart.updatedAt =
        new Date().toISOString();

      res.json({
        success: true,

        cart:
          buildCartResponse(
            userId
          ),
      });

      return;
    }

    const product =
      productRepository.getById(
        productId
      );

    if (
      product &&
      numQuantity >
        product.stock
    ) {
      res.status(400).json({
        success: false,

        error:
          `Requested quantity exceeds available stock (${product.stock} units).`,

        availableStock:
          product.stock,
      });

      return;
    }

    const existing =
      cart.items.find(
        (i) =>
          i.productId ===
          productId
      );

    if (existing) {
      existing.quantity =
        numQuantity;

      cart.updatedAt =
        new Date().toISOString();
    }

    res.json({
      success: true,

      cart:
        buildCartResponse(
          userId
        ),
    });
  }
);

app.delete(
  '/api/cart/items/:productId',
  authenticateUser,

  (
    req: Request,
    res: Response
  ) => {
    const userId =
      (
        req as AuthenticatedRequest
      ).userId;

    const { productId } =
      req.params;

    const cart =
      userCarts.get(userId);

    if (cart) {
      cart.items =
        cart.items.filter(
          (i) =>
            i.productId !==
            productId
        );

      cart.updatedAt =
        new Date().toISOString();
    }

    res.json({
      success: true,

      cart:
        buildCartResponse(
          userId
        ),
    });
  }
);

/* =========================================================
 * ADDRESSES
 * ========================================================= */

interface ServerAddress {
  id: string;
  userId: string;
  fullName: string;
  phone: string;
  addressLine: string;
  apartment?: string;
  area?: string;
  city: string;
  state: string;
  pincode: string;
  isDefault?: boolean;
}

const userAddresses =
  new Map<
    string,
    ServerAddress[]
  >();

app.get(
  '/api/addresses',
  authenticateUser,

  (
    req: Request,
    res: Response
  ) => {
    const userId =
      (
        req as AuthenticatedRequest
      ).userId;

    const addresses =
      userAddresses.get(
        userId
      ) || [];

    res.json({
      success: true,

      addresses,
    });
  }
);

app.post(
  '/api/addresses',
  authenticateUser,

  (
    req: Request,
    res: Response
  ) => {
    const userId =
      (
        req as AuthenticatedRequest
      ).userId;

    const {
      fullName,
      phone,
      addressLine,
      apartment,
      area,
      city,
      state,
      pincode,
      isDefault,
    } = req.body;

    if (
      !fullName ||
      !fullName.trim()
    ) {
      res.status(400).json({
        success: false,

        error:
          'Full name is required.',
      });

      return;
    }

    if (
      !phone ||
      phone.trim().length < 10
    ) {
      res.status(400).json({
        success: false,

        error:
          'A valid 10-digit mobile number is required.',
      });

      return;
    }

    if (
      !addressLine ||
      !addressLine.trim()
    ) {
      res.status(400).json({
        success: false,

        error:
          'Street address is required.',
      });

      return;
    }

    if (
      !city ||
      !city.trim()
    ) {
      res.status(400).json({
        success: false,

        error:
          'City is required.',
      });

      return;
    }

    if (
      !state ||
      !state.trim()
    ) {
      res.status(400).json({
        success: false,

        error:
          'State is required.',
      });

      return;
    }

    if (
      !pincode ||
      pincode.trim().length < 6
    ) {
      res.status(400).json({
        success: false,

        error:
          'A valid 6-digit postal pincode is required.',
      });

      return;
    }

    let list =
      userAddresses.get(
        userId
      );

    if (!list) {
      list = [];

      userAddresses.set(
        userId,
        list
      );
    }

    const newAddress:
      ServerAddress = {
      id:
        'addr_' +
        Date.now() +
        '_' +
        Math.random()
          .toString(36)
          .substring(2, 6),

      userId,

      fullName:
        fullName.trim(),

      phone:
        phone.trim(),

      addressLine:
        addressLine.trim(),

      apartment:
        apartment?.trim() ||
        '',

      area:
        area?.trim() || '',

      city:
        city.trim(),

      state:
        state.trim(),

      pincode:
        pincode.trim(),

      isDefault:
        list.length === 0 ||
        !!isDefault,
    };

    if (
      newAddress.isDefault
    ) {
      list.forEach(
        (a) =>
          (a.isDefault =
            false)
      );
    }

    list.unshift(
      newAddress
    );

    res.json({
      success: true,

      address:
        newAddress,
    });
  }
);

app.patch(
  '/api/addresses/:id',
  authenticateUser,

  (
    req: Request,
    res: Response
  ) => {
    const userId =
      (
        req as AuthenticatedRequest
      ).userId;

    const { id } =
      req.params;

    const list =
      userAddresses.get(
        userId
      ) || [];

    const address =
      list.find(
        (a) =>
          a.id === id
      );

    if (!address) {
      res.status(404).json({
        success: false,

        error:
          'Address not found.',
      });

      return;
    }

    const {
      fullName,
      phone,
      addressLine,
      apartment,
      area,
      city,
      state,
      pincode,
      isDefault,
    } = req.body;

    if (
      fullName !==
      undefined
    ) {
      address.fullName =
        fullName.trim();
    }

    if (
      phone !==
      undefined
    ) {
      address.phone =
        phone.trim();
    }

    if (
      addressLine !==
      undefined
    ) {
      address.addressLine =
        addressLine.trim();
    }

    if (
      apartment !==
      undefined
    ) {
      address.apartment =
        apartment.trim();
    }

    if (
      area !==
      undefined
    ) {
      address.area =
        area.trim();
    }

    if (
      city !==
      undefined
    ) {
      address.city =
        city.trim();
    }

    if (
      state !==
      undefined
    ) {
      address.state =
        state.trim();
    }

    if (
      pincode !==
      undefined
    ) {
      address.pincode =
        pincode.trim();
    }

    if (isDefault) {
      list.forEach(
        (a) =>
          (a.isDefault =
            false)
      );

      address.isDefault =
        true;
    }

    res.json({
      success: true,

      address,
    });
  }
);

app.delete(
  '/api/addresses/:id',
  authenticateUser,

  (
    req: Request,
    res: Response
  ) => {
    const userId =
      (
        req as AuthenticatedRequest
      ).userId;

    const { id } =
      req.params;

    let list =
      userAddresses.get(
        userId
      ) || [];

    list =
      list.filter(
        (a) =>
          a.id !== id
      );

    userAddresses.set(
      userId,
      list
    );

    res.json({
      success: true,
    });
  }
);

/* =========================================================
 * RAZORPAY ONLINE PAYMENTS
 * ========================================================= */

interface RazorpayCreateOrderResponse {
  id: string;
  entity: string;
  amount: number;
  amount_paid?: number;
  amount_due?: number;
  currency: string;
  receipt?: string;
  status: string;
}

const razorpayKeyId =
  process.env.RAZORPAY_KEY_ID?.trim() || '';

const razorpayKeySecret =
  process.env.RAZORPAY_KEY_SECRET?.trim() || '';

const processedRazorpayPayments =
  new Map<string, string>();

function isRazorpayConfigured(): boolean {
  return (
    razorpayKeyId.length > 0 &&
    razorpayKeySecret.length > 0
  );
}

function getRazorpayAuthHeader(): string {
  const credentials =
    `${razorpayKeyId}:${razorpayKeySecret}`;

  return (
    'Basic ' +
    Buffer.from(credentials).toString('base64')
  );
}

function calculateOrderTotals(
  subtotal: number
) {
  const deliveryFee =
    subtotal >= 10000
      ? 0
      : 999;

  const tax =
    Math.round(
      subtotal * 0.18
    );

  const totalAmount =
    subtotal +
    deliveryFee +
    tax;

  return {
    deliveryFee,
    tax,
    totalAmount,
  };
}

async function createRazorpayOrder(
  amountInRupees: number,
  receipt: string,
  notes: Record<string, string>
): Promise<RazorpayCreateOrderResponse> {
  if (!isRazorpayConfigured()) {
    throw new Error(
      'Razorpay is not configured on the server. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to .env.'
    );
  }

  const response =
    await fetch(
      'https://api.razorpay.com/v1/orders',
      {
        method: 'POST',

        headers: {
          Authorization:
            getRazorpayAuthHeader(),

          'Content-Type':
            'application/json',
        },

        body: JSON.stringify({
          amount:
            Math.round(
              amountInRupees * 100
            ),

          currency: 'INR',

          receipt,

          notes,
        }),
      }
    );

  const data =
    await response.json().catch(
      () => ({})
    );

  if (!response.ok) {
    console.error(
      '[AirSpace AI] Razorpay order creation failed:',
      data
    );

    throw new Error(
      data?.error?.description ||
      'Unable to create Razorpay payment order.'
    );
  }

  return data as RazorpayCreateOrderResponse;
}

function verifyRazorpaySignature(
  razorpayOrderId: string,
  razorpayPaymentId: string,
  razorpaySignature: string
): boolean {
  if (!razorpayKeySecret) {
    return false;
  }

  const generatedSignature =
    crypto
      .createHmac(
        'sha256',
        razorpayKeySecret
      )
      .update(
        `${razorpayOrderId}|${razorpayPaymentId}`
      )
      .digest('hex');

  const expected = Buffer.from(
    generatedSignature,
    'utf8'
  );

  const actual = Buffer.from(
    razorpaySignature,
    'utf8'
  );

  if (expected.length !== actual.length) {
    return false;
  }

  return crypto.timingSafeEqual(
    expected,
    actual
  );
}

async function fetchRazorpayPayment(
  paymentId: string
): Promise<any> {
  if (!isRazorpayConfigured()) {
    throw new Error(
      'Razorpay is not configured on the server.'
    );
  }

  const response =
    await fetch(
      `https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}`,
      {
        method: 'GET',

        headers: {
          Authorization:
            getRazorpayAuthHeader(),
        },
      }
    );

  const data =
    await response.json().catch(
      () => ({})
    );

  if (!response.ok) {
    console.error(
      '[AirSpace AI] Razorpay payment lookup failed:',
      data
    );

    throw new Error(
      data?.error?.description ||
      'Unable to verify Razorpay payment status.'
    );
  }

  return data;
}

/**
 * Return the public Razorpay Key ID to the frontend.
 * The Key Secret is NEVER returned.
 */
app.get(
  '/api/payment/config',
  authenticateUser,

  (
    _req: Request,
    res: Response
  ) => {
    res.json({
      success: true,

      configured:
        isRazorpayConfigured(),

      keyId:
        razorpayKeyId || null,
    });
  }
);

/**
 * Create a Razorpay order using the server-calculated
 * cart total. The client never supplies the amount.
 */
app.post(
  '/api/payment/create-order',
  authenticateUser,

  async (
    req: Request,
    res: Response
  ): Promise<void> => {
    try {
      if (!isRazorpayConfigured()) {
        res.status(503).json({
          success: false,

          error:
            'Online payment is not configured yet. Add Razorpay test credentials to the server .env file.',

          code:
            'RAZORPAY_NOT_CONFIGURED',
        });

        return;
      }

      const userId =
        (
          req as AuthenticatedRequest
        ).userId;

      const {
        addressId,
        paymentMethod,
      } = req.body;

      const allowedOnlineMethods = [
        'upi',
        'card',
        'netbanking',
      ];

      if (
        !allowedOnlineMethods.includes(
          paymentMethod
        )
      ) {
        res.status(400).json({
          success: false,

          error:
            'Please select UPI, Card or Net Banking for online payment.',
        });

        return;
      }

      /* 1. Verify address */
      const addresses =
        userAddresses.get(
          userId
        ) || [];

      const address =
        addresses.find(
          (a) =>
            a.id ===
            addressId
        );

      if (!address) {
        res.status(400).json({
          success: false,

          error:
            'Please select a valid delivery address.',
        });

        return;
      }

      /* 2. Verify cart */
      const cartRecord =
        userCarts.get(
          userId
        );

      if (
        !cartRecord ||
        cartRecord.items.length ===
          0
      ) {
        res.status(400).json({
          success: false,

          error:
            'Your cart is empty.',
        });

        return;
      }

      /* 3. Verify stock and calculate total */
      let subtotal = 0;

      for (
        const item of
          cartRecord.items
      ) {
        const product =
          productRepository.getById(
            item.productId
          );

        if (!product) {
          res.status(400).json({
            success: false,

            error:
              `Product with ID ${item.productId} is no longer available.`,
          });

          return;
        }

        if (
          item.quantity >
          product.stock
        ) {
          res.status(400).json({
            success: false,

            error:
              `Insufficient stock for "${product.name}". Available: ${product.stock} units, in your cart: ${item.quantity}.`,

            availableStock:
              product.stock,
          });

          return;
        }

        subtotal +=
          product.price *
          item.quantity;
      }

      const {
        deliveryFee,
        tax,
        totalAmount,
      } =
        calculateOrderTotals(
          subtotal
        );

      const receipt =
        `ASP-PAY-${Date.now()}`;

      const razorpayOrder =
        await createRazorpayOrder(
          totalAmount,
          receipt,
          {
            userId,
            addressId,
            paymentMethod,
          }
        );

      res.json({
        success: true,

        keyId:
          razorpayKeyId,

        razorpayOrderId:
          razorpayOrder.id,

        amount:
          razorpayOrder.amount,

        currency:
          razorpayOrder.currency,

        receipt,

        subtotal,

        deliveryFee,

        tax,

        totalAmount,
      });

    } catch (
      error: unknown
    ) {
      console.error(
        '[AirSpace AI] Error creating Razorpay order:',
        error
      );

      res.status(500).json({
        success: false,

        error:
          error instanceof Error
            ? error.message
            : 'Unable to create online payment order.',
      });
    }
  }
);

/**
 * Verify Razorpay's checkout signature and then create
 * the actual AirSpace order.
 *
 * The order is created ONLY after signature verification
 * and a successful/captured Razorpay payment status.
 */
app.post(
  '/api/payment/verify',
  authenticateUser,

  async (
    req: Request,
    res: Response
  ): Promise<void> => {
    try {
      if (!isRazorpayConfigured()) {
        res.status(503).json({
          success: false,

          error:
            'Razorpay is not configured on the server.',
        });

        return;
      }

      const userId =
        (
          req as AuthenticatedRequest
        ).userId;

      // Accept the normal camelCase payload used by our frontend.
      // Also accept Razorpay's snake_case field names for compatibility.
      const razorpayOrderId = String(
        req.body?.razorpayOrderId ||
          req.body?.razorpay_order_id ||
          ''
      ).trim();

      const razorpayPaymentId = String(
        req.body?.razorpayPaymentId ||
          req.body?.razorpay_payment_id ||
          ''
      ).trim();

      const razorpaySignature = String(
        req.body?.razorpaySignature ||
          req.body?.razorpay_signature ||
          ''
      ).trim();

      const addressId = String(
        req.body?.addressId || ''
      ).trim();

      const paymentMethod = req.body?.paymentMethod;

      if (
        !razorpayOrderId ||
        !razorpayPaymentId ||
        !razorpaySignature ||
        !addressId
      ) {
        res.status(400).json({
          success: false,

          error:
            'Missing Razorpay payment verification details.',

          missing: {
            razorpayOrderId: !razorpayOrderId,
            razorpayPaymentId: !razorpayPaymentId,
            razorpaySignature: !razorpaySignature,
            addressId: !addressId,
          },
        });

        return;
      }

      if (
        ![
          'upi',
          'card',
          'netbanking',
        ].includes(
          paymentMethod
        )
      ) {
        res.status(400).json({
          success: false,

          error:
            'Invalid online payment method.',
        });

        return;
      }

      /* Prevent the same payment from creating two orders. */
      const existingOrderId =
        processedRazorpayPayments.get(
          razorpayPaymentId
        );

      if (existingOrderId) {
        const orders =
          userOrders.get(
            userId
          ) || [];

        const existingOrder =
          orders.find(
            (order) =>
              order.id ===
              existingOrderId
          );

        if (existingOrder) {
          res.json({
            success: true,

            alreadyProcessed:
              true,

            order:
              existingOrder,
          });

          return;
        }
      }

      /* 1. Verify HMAC signature */
      const signatureValid =
        verifyRazorpaySignature(
          razorpayOrderId,
          razorpayPaymentId,
          razorpaySignature
        );

      if (!signatureValid) {
        res.status(400).json({
          success: false,

          error:
            'Razorpay payment signature verification failed.',

          code:
            'PAYMENT_SIGNATURE_INVALID',
        });

        return;
      }

      /* 2. Verify payment status from Razorpay */
      const razorpayPayment =
        await fetchRazorpayPayment(
          razorpayPaymentId
        );

      if (
        razorpayPayment.order_id !==
        razorpayOrderId
      ) {
        res.status(400).json({
          success: false,

          error:
            'Payment does not belong to the expected Razorpay order.',
        });

        return;
      }

      if (
        razorpayPayment.status !==
        'captured'
      ) {
        res.status(400).json({
          success: false,

          error:
            `Payment has not been captured. Current status: ${razorpayPayment.status || 'unknown'}.`,

          paymentStatus:
            razorpayPayment.status ||
            'unknown',
        });

        return;
      }

      /* 3. Verify address */
      const addresses =
        userAddresses.get(
          userId
        ) || [];

      const address =
        addresses.find(
          (a) =>
            a.id ===
            addressId
        );

      if (!address) {
        res.status(400).json({
          success: false,

          error:
            'Please select a valid delivery address.',
        });

        return;
      }

      /* 4. Verify cart */
      const cartRecord =
        userCarts.get(
          userId
        );

      if (
        !cartRecord ||
        cartRecord.items.length ===
          0
      ) {
        res.status(400).json({
          success: false,

          error:
            'Your cart is empty.',
        });

        return;
      }

      /* 5. Recalculate cart totals on the server */
      let subtotal = 0;

      const orderItems:
        ServerOrderItem[] = [];

      for (
        const item of
          cartRecord.items
      ) {
        const product =
          productRepository.getById(
            item.productId
          );

        if (!product) {
          res.status(400).json({
            success: false,

            error:
              `Product with ID ${item.productId} is no longer available.`,
          });

          return;
        }

        if (
          item.quantity >
          product.stock
        ) {
          res.status(400).json({
            success: false,

            error:
              `Insufficient stock for "${product.name}". Available: ${product.stock} units, in your cart: ${item.quantity}.`,

            availableStock:
              product.stock,
          });

          return;
        }

        subtotal +=
          product.price *
          item.quantity;

        orderItems.push({
          productId:
            product.id,

          name:
            product.name,

          price:
            product.price,

          quantity:
            item.quantity,

          imageUrl:
            product.imageUrl,
        });
      }

      const {
        deliveryFee,
        tax,
        totalAmount,
      } =
        calculateOrderTotals(
          subtotal
        );

      /* 6. Verify Razorpay amount matches our server total */
      const expectedAmount =
        Math.round(
          totalAmount * 100
        );

      if (
        Number(
          razorpayPayment.amount
        ) !== expectedAmount
      ) {
        res.status(400).json({
          success: false,

          error:
            'Payment amount does not match the current order total.',
        });

        return;
      }

      /* 7. Deduct stock only after successful payment */
      for (
        const item of
          orderItems
      ) {
        productRepository.decreaseStock(
          item.productId,
          item.quantity
        );
      }

      /* 8. Clear cart */
      cartRecord.items = [];

      cartRecord.updatedAt =
        new Date().toISOString();

      /* 9. Create paid order */
      const orderId =
        'ASP-ORD-' +
        Math.floor(
          100000 +
            Math.random() *
              900000
        );

      const newOrder:
        ServerOrder = {
        id:
          orderId,

        userId,

        items:
          orderItems,

        shippingAddress:
          {
            ...address,
          },

        subtotal,

        deliveryFee,

        tax,

        totalAmount,

        paymentMethod,

        paymentStatus:
          'completed',

        orderStatus:
          'Order Placed',

        estimatedDelivery:
          '3-5 Business Days (White-Glove Architectural Delivery)',

        createdAt:
          new Date().toISOString(),

        updatedAt:
          new Date().toISOString(),
      };

      let orders =
        userOrders.get(
          userId
        );

      if (!orders) {
        orders = [];

        userOrders.set(
          userId,
          orders
        );
      }

      orders.unshift(
        newOrder
      );

      processedRazorpayPayments.set(
        razorpayPaymentId,
        orderId
      );

      res.json({
        success: true,

        order:
          newOrder,

        payment: {
          id:
            razorpayPaymentId,

          razorpayOrderId,

          status:
            razorpayPayment.status,
        },
      });

    } catch (
      error: unknown
    ) {
      console.error(
        '[AirSpace AI] Razorpay payment verification failed:',
        error
      );

      res.status(500).json({
        success: false,

        error:
          error instanceof Error
            ? error.message
            : 'Unable to verify online payment.',
      });
    }
  }
);


/* =========================================================
 * ORDERS
 * ========================================================= */

interface ServerOrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl: string;
}

interface ServerOrder {
  id: string;

  userId: string;

  items:
    ServerOrderItem[];

  shippingAddress:
    ServerAddress;

  subtotal: number;

  deliveryFee: number;

  tax: number;

  totalAmount: number;

  paymentMethod:
    | 'upi'
    | 'card'
    | 'netbanking'
    | 'cod';

  paymentStatus:
    | 'pending'
    | 'completed'
    | 'failed'
    | 'cod_pending';

  orderStatus:
    | 'Order Placed'
    | 'Confirmed'
    | 'Processing'
    | 'Shipped'
    | 'Out for Delivery'
    | 'Delivered'
    | 'Cancelled';

  estimatedDelivery: string;

  createdAt: string;

  updatedAt?: string;
}

const userOrders =
  new Map<
    string,
    ServerOrder[]
  >();

app.post(
  '/api/orders',
  authenticateUser,

  (
    req: Request,
    res: Response
  ) => {
    const userId =
      (
        req as AuthenticatedRequest
      ).userId;

    const {
      addressId,
      paymentMethod,
    } = req.body;

    /* 1. Verify address */

    const addresses =
      userAddresses.get(
        userId
      ) || [];

    const address =
      addresses.find(
        (a) =>
          a.id ===
          addressId
      );

    if (!address) {
      res.status(400).json({
        success: false,

        error:
          'Please select a valid delivery address.',
      });

      return;
    }

    /* 2. Verify cart */

    const cartRecord =
      userCarts.get(
        userId
      );

    if (
      !cartRecord ||
      cartRecord.items.length ===
        0
    ) {
      res.status(400).json({
        success: false,

        error:
          'Your cart is empty.',
      });

      return;
    }

    /* 3. Verify stock */

    let subtotal = 0;

    const orderItems:
      ServerOrderItem[] = [];

    for (
      const item of
        cartRecord.items
    ) {
      const product =
        productRepository.getById(
          item.productId
        );

      if (!product) {
        res.status(400).json({
          success: false,

          error:
            `Product with ID ${item.productId} is no longer available.`,
        });

        return;
      }

      if (
        item.quantity >
        product.stock
      ) {
        res.status(400).json({
          success: false,

          error:
            `Insufficient stock for "${product.name}". Available: ${product.stock} units, in your cart: ${item.quantity}.`,

          availableStock:
            product.stock,
        });

        return;
      }

      subtotal +=
        product.price *
        item.quantity;

      orderItems.push({
        productId:
          product.id,

        name:
          product.name,

        price:
          product.price,

        quantity:
          item.quantity,

        imageUrl:
          product.imageUrl,
      });
    }

    /* 4. Payment */

    const validMethods = [
      'upi',
      'card',
      'netbanking',
      'cod',
    ];

    if (
      !validMethods.includes(
        paymentMethod
      )
    ) {
      res.status(400).json({
        success: false,

        error:
          'Please select a valid payment method.',
      });

      return;
    }

    if (
      paymentMethod !==
      'cod'
    ) {
      res.status(400).json({
        success: false,

        error:
          'Payment gateway integration required. Please select Cash on Delivery to place your order.',

        code:
          'GATEWAY_REQUIRED',
      });

      return;
    }

    /* 5. Calculate totals */

    const deliveryFee =
      subtotal >= 10000
        ? 0
        : 999;

    const tax =
      Math.round(
        subtotal * 0.18
      );

    const totalAmount =
      subtotal +
      deliveryFee +
      tax;

    /* 6. Deduct stock */

    for (
      const item of
        orderItems
    ) {
      productRepository.decreaseStock(
        item.productId,
        item.quantity
      );
    }

    /* 7. Clear cart */

    cartRecord.items = [];

    cartRecord.updatedAt =
      new Date().toISOString();

    /* 8. Create order */

    const orderId =
      'ASP-ORD-' +
      Math.floor(
        100000 +
          Math.random() *
            900000
      );

    const newOrder:
      ServerOrder = {
      id: orderId,

      userId,

      items:
        orderItems,

      shippingAddress:
        {
          ...address,
        },

      subtotal,

      deliveryFee,

      tax,

      totalAmount,

      paymentMethod:
        'cod',

      paymentStatus:
        'cod_pending',

      orderStatus:
        'Order Placed',

      estimatedDelivery:
        '3-5 Business Days (White-Glove Architectural Delivery)',

      createdAt:
        new Date().toISOString(),
    };

    let orders =
      userOrders.get(
        userId
      );

    if (!orders) {
      orders = [];

      userOrders.set(
        userId,
        orders
      );
    }

    orders.unshift(
      newOrder
    );

    res.json({
      success: true,

      order:
        newOrder,
    });
  }
);

app.get(
  '/api/orders',
  authenticateUser,

  (
    req: Request,
    res: Response
  ) => {
    const userId =
      (
        req as AuthenticatedRequest
      ).userId;

    const orders =
      userOrders.get(
        userId
      ) || [];

    res.json({
      success: true,

      orders,
    });
  }
);

app.get(
  '/api/orders/:id',
  authenticateUser,

  (
    req: Request,
    res: Response
  ) => {
    const userId =
      (
        req as AuthenticatedRequest
      ).userId;

    const { id } =
      req.params;

    const orders =
      userOrders.get(
        userId
      ) || [];

    const order =
      orders.find(
        (o) =>
          o.id === id
      );

    if (!order) {
      res.status(404).json({
        success: false,

        error:
          'Order not found.',
      });

      return;
    }

    res.json({
      success: true,

      order,
    });
  }
);

app.patch(
  '/api/orders/:id/cancel',
  authenticateUser,

  (
    req: Request,
    res: Response
  ) => {
    const userId =
      (
        req as AuthenticatedRequest
      ).userId;

    const { id } =
      req.params;

    const orders =
      userOrders.get(
        userId
      ) || [];

    const order =
      orders.find(
        (o) =>
          o.id === id
      );

    if (!order) {
      res.status(404).json({
        success: false,

        error:
          'Order not found.',
      });

      return;
    }

    if (
      order.orderStatus !==
        'Order Placed' &&
      order.orderStatus !==
        'Confirmed'
    ) {
      res.status(400).json({
        success: false,

        error:
          `Order cannot be cancelled in status "${order.orderStatus}".`,
      });

      return;
    }

    /* Restore stock */

    for (
      const item of
        order.items
    ) {
      productRepository.increaseStock(
        item.productId,
        item.quantity
      );
    }

    order.orderStatus =
      'Cancelled';

    order.updatedAt =
      new Date().toISOString();

    res.json({
      success: true,

      order,
    });
  }
);

/* =========================================================
 * START SERVER
 * ========================================================= */

async function startServer() {
  if (!isProd) {
    const vite =
      await createViteServer({
        server: {
          middlewareMode: true,
        },

        appType: 'spa',
      });

    app.use(
      vite.middlewares
    );
  } else {
    app.use(
      express.static(
        path.resolve(
          __dirname,
          'dist'
        )
      )
    );

    app.get(
      '*',
      (
        _req: Request,
        res: Response
      ) => {
        res.sendFile(
          path.resolve(
            __dirname,
            'dist',
            'index.html'
          )
        );
      }
    );
  }

  app.listen(
    PORT,
    '0.0.0.0',
    () => {
      console.log(
        `[AirSpace AI] Server running at http://localhost:${PORT}`
      );

      console.log(
        `[AirSpace AI] Firebase Admin ready: ${firebaseAdminReady}`
      );
    }
  );
}

startServer();