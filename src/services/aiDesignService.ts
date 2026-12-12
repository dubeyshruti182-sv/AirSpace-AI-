import { RoomTypeId, ChatMessage } from '../types';

export interface GenerationResult {
  designId: string;
  generatedImageUrl: string;
  designNotes: string;
  roomType: RoomTypeId;
}

export interface ModificationResult {
  designId: string;
  generatedImageUrl: string;
  responseText: string;
}

export const aiDesignService = {
  /**
   * Real image-to-image room design generation.
   * Sends the actual user-uploaded image file, selected room type, and design prompt to the backend.
   */
  async generateRoomDesign(
    imageFile: File,
    roomType: RoomTypeId,
    designPrompt?: string
  ): Promise<GenerationResult> {
    const formData = new FormData();
    formData.append('image', imageFile);
    formData.append('roomType', roomType);
    if (designPrompt) {
      formData.append('designPrompt', designPrompt);
    }

    let response: globalThis.Response;
    try {
      response = await fetch('/api/design/generate', {
        method: 'POST',
        body: formData,
      });
    } catch (_err) {
      throw new Error('Unable to connect to the AI design service.');
    }

    let data: any;
    try {
      data = await response.json();
    } catch (_err) {
      throw new Error('Unable to generate the design.');
    }

    if (!response.ok || !data.success) {
      if (data.code === 'NOT_CONFIGURED' || (data.error && data.error.includes('not configured'))) {
        throw new Error('AI image generation is not configured yet.');
      }
      throw new Error(data.error || 'Unable to generate the design.');
    }

    if (!data.imageUrl) {
      throw new Error('Unable to generate the design.');
    }

    return {
      designId: data.designId,
      generatedImageUrl: data.imageUrl,
      designNotes: data.designNotes || '',
      roomType: data.roomType || roomType,
    };
  },

  /**
   * Multi-turn conversational design modification.
   * Modifies the current generated room while preserving architecture and geometry.
   */
  async modifyRoomDesign(
    designId: string,
    currentImage: string,
    instruction: string,
    roomType: RoomTypeId,
    conversationHistory: ChatMessage[]
  ): Promise<ModificationResult> {
    let response: globalThis.Response;
    try {
      response = await fetch(`/api/design/${designId}/modify`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          instruction,
          currentImage,
          roomType,
          conversationHistory,
        }),
      });
    } catch (_err) {
      throw new Error('Unable to connect to the AI design service.');
    }

    let data: any;
    try {
      data = await response.json();
    } catch (_err) {
      throw new Error('Unable to modify the design.');
    }

    if (!response.ok || !data.success) {
      if (data.code === 'NOT_CONFIGURED' || (data.error && data.error.includes('not configured'))) {
        throw new Error('AI image generation is not configured yet.');
      }
      throw new Error(data.error || 'Unable to modify the design.');
    }

    if (!data.imageUrl) {
      throw new Error('Unable to modify the design.');
    }

    return {
      designId: data.designId || designId,
      generatedImageUrl: data.imageUrl,
      responseText: data.responseText || 'Design updated successfully.',
    };
  },
};
