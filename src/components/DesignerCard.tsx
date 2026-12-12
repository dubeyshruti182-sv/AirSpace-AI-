import React from 'react';
import { Designer } from '../types';
import { Star, MapPin, Briefcase, ArrowUpRight } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface DesignerCardProps {
  designer: Designer;
}

export const DesignerCard: React.FC<DesignerCardProps> = ({ designer }) => {
  const { navigateToDesignerProfile } = useApp();

  return (
    <div
      onClick={() => navigateToDesignerProfile(designer.id)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && navigateToDesignerProfile(designer.id)}
      className="group bg-[#FAF8F5] border border-[#E6DFD5] hover:border-[#D5C9BC] rounded-3xl p-6 transition-all duration-300 hover:shadow-xl flex flex-col justify-between cursor-pointer text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#B28B67]"
    >
      <div className="space-y-4">
        {/* Top: Profile image & Rating */}
        <div className="flex items-start justify-between gap-2">
          <div className="w-16 h-16 rounded-2xl overflow-hidden bg-[#E2D9CE] border border-[#D5C9BC] shadow-xs group-hover:scale-105 transition-transform duration-300 shrink-0">
            <img
              src={designer.profileImageUrl}
              alt={designer.name}
              className="w-full h-full object-cover"
              loading="lazy"
            />
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F4EFEB] border border-[#E6DFD5] text-xs font-semibold text-[#1E1B18]">
            <Star className="w-3.5 h-3.5 fill-[#B28B67] text-[#B28B67]" />
            <span>{designer.rating.toFixed(1)}</span>
            <span className="text-[11px] font-normal text-[#797167]">
              ({designer.reviewCount || 124} reviews)
            </span>
          </div>
        </div>

        {/* Name & Location */}
        <div>
          <h3 className="font-serif text-xl font-bold text-[#1E1B18] group-hover:text-[#B28B67] transition-colors">
            {designer.name}
          </h3>
          <div className="flex items-center gap-1.5 text-xs text-[#797167] mt-1">
            <MapPin className="w-3.5 h-3.5 text-[#B28B67] shrink-0" />
            <span>{designer.location}</span>
          </div>
        </div>

        {/* Specialization Tags */}
        <div className="text-xs font-medium text-[#B28B67]">
          {designer.specializations.join(' • ')}
        </div>

        {/* Experience */}
        <div className="flex items-center gap-1.5 text-xs text-[#797167]">
          <Briefcase className="w-3.5 h-3.5 text-[#A0988E]" />
          <span>{designer.experience}</span>
        </div>
      </div>

      {/* View Profile Action */}
      <div className="pt-6">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            navigateToDesignerProfile(designer.id);
          }}
          className="w-full py-2.5 px-4 rounded-xl bg-[#F4EFEB] hover:bg-[#1E1B18] text-[#1E1B18] hover:text-white text-xs font-semibold transition-all duration-200 inline-flex items-center justify-center gap-1.5 shadow-2xs group/btn"
        >
          <span>View Profile</span>
          <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
        </button>
      </div>
    </div>
  );
};
