"use client";
import React from "react";
import {
  MdDesktopWindows,
  MdDns,
  MdWidgets,
  MdCallSplit,
  MdCode,
  MdStorage,
  MdLayers,
  MdBuild,
} from "react-icons/md";
import { useLanguage } from "@/app/context/LanguageContext";
import { Reveal, StaggerGroup, StaggerItem, SkillBar } from "@/app/components/MotionPrimitives";

const ICON_MAP = {
  desktop: MdDesktopWindows,
  dns: MdDns,
  widgets: MdWidgets,
  split: MdCallSplit,
  code: MdCode,
  storage: MdStorage,
  layers: MdLayers,
  build: MdBuild,
};

export default function SkillsSection({ skillGroups = [] }) {
  const { language } = useLanguage();

  if (!skillGroups || skillGroups.length === 0) return null;

  return (
    <section
      id="section-skills"
      className="max-w-5xl mx-auto px-4 sm:px-6 md:px-8 py-10 sm:py-14 md:py-16 border-t border-outline"
    >
      <Reveal>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 sm:gap-3 mb-6 sm:mb-8">
          <div>
            <span className="font-mono text-xs font-medium text-on-surface-muted uppercase tracking-wider">
              03 / SKILLS
            </span>
            <h2 className="font-display text-2xl sm:text-[32px] font-semibold tracking-[-0.02em] leading-tight text-on-surface mt-1">
              {language === "th" ? "ทักษะและความสามารถ" : "Skills"}
            </h2>
          </div>
          <span className="font-mono text-[11px] text-on-surface-muted uppercase tracking-wider">
            {language === "th" ? "ระดับความถนัด" : "PROFICIENCY"}
          </span>
        </div>
      </Reveal>

      <StaggerGroup className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {skillGroups.map((group, gIdx) => {
          const GroupIcon = ICON_MAP[group.iconKey] || MdCode;
          return (
            <StaggerItem key={group.id || group.title} className="h-full">
              <div className="h-full bg-surface-panel border border-outline rounded-[8px] p-4 sm:p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] hover:border-outline-strong transition-colors duration-200 flex flex-col gap-4">
                <div className="flex items-center gap-2 pb-3 border-b border-outline">
                  <GroupIcon className="text-[18px] text-primary shrink-0" aria-hidden="true" />
                  <h3 className="font-mono text-xs font-semibold text-on-surface uppercase tracking-wider">
                    {group.title}
                  </h3>
                </div>

                <div className="space-y-3.5">
                  {(group.skills || []).map((skill, sIdx) => (
                    <div key={skill.id || skill.name} className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-medium text-on-surface">
                          {skill.name}
                        </span>
                        <span className="font-mono text-[11px] text-on-surface-muted tabular-nums shrink-0">
                          {skill.percent}%
                        </span>
                      </div>
                      <SkillBar percent={skill.percent} delay={gIdx * 0.06 + sIdx * 0.05} />
                    </div>
                  ))}
                </div>
              </div>
            </StaggerItem>
          );
        })}
      </StaggerGroup>
    </section>
  );
}
