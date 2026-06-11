import svgPaths from "./svg-2l2vas9gx6";
import imgFrame60 from "./ff92a374941080a871bd21ac04f5c5fac1f0dd7b.png";

type MessageDotProps = {
  path: string;
  delay?: number;
  duration?: number;
  r?: number;
};

function MessageDot({ path, delay = 0, duration = 3.2, r = 2.6 }: MessageDotProps) {
  const begin = `${delay}s`;

  // Reuse the same animated dot so the Figma-style flow lines stay easy to follow.
  return (
    <circle className="figma-flow-dot" r={r}>
      <animateMotion dur={`${duration}s`} begin={begin} repeatCount="indefinite" path={path} />
    </circle>
  );
}

function Frame48() {
  return (
    <div className="content-stretch flex items-center justify-center overflow-clip relative shrink-0 w-[120.73px]">
      <p className="[word-break:break-word] font-['Inter:Regular',sans-serif] font-normal leading-[normal] not-italic relative shrink-0 text-[15.964px] text-black tracking-[-1.7561px] whitespace-nowrap">SOURCES</p>
    </div>
  );
}

function Frame21() {
  return (
    <div className="[word-break:break-word] content-stretch flex flex-col font-['Google_Sans_Code:Regular',sans-serif] font-normal gap-[3.771px] items-start leading-[normal] relative shrink-0 w-[80.449px]">
      <p className="relative shrink-0 text-[10.056px] text-black tracking-[-1.1062px] w-full">Vendor Agreement</p>
      <p className="relative shrink-0 text-[#7c7c7c] text-[8.799px] tracking-[-0.9679px] w-full">PDF</p>
    </div>
  );
}

function Frame20() {
  return (
    <div className="content-stretch flex flex-col gap-[3.771px] items-start relative shrink-0 w-full">
      <div className="bg-[#d9d9d9] h-[2.514px] relative shrink-0 w-full" />
      <div className="bg-[#d9d9d9] h-[2.514px] relative shrink-0 w-[89.877px]" />
      <div className="bg-[#d9d9d9] h-[2.514px] relative shrink-0 w-[95.533px]" />
      <div className="bg-[#d9d9d9] h-[2.514px] relative shrink-0 w-[81.078px]" />
      <div className="bg-[#d9d9d9] h-[2.514px] relative shrink-0 w-[60.965px]" />
      <div className="bg-[#d9d9d9] h-[2.514px] relative shrink-0 w-full" />
      <div className="bg-[#d9d9d9] h-[2.514px] relative shrink-0 w-[86.106px]" />
      <div className="bg-[#d9d9d9] h-[2.514px] relative shrink-0 w-[66.622px]" />
      <div className="bg-[#d9d9d9] h-[2.514px] relative shrink-0 w-[95.533px]" />
      <div className="bg-[#518bfe] h-[2.514px] relative shrink-0 w-[81.078px]" />
      <div className="bg-[#518bfe] h-[2.514px] relative shrink-0 w-full" />
      <div className="bg-[#d9d9d9] h-[2.514px] relative shrink-0 w-[66.622px]" />
      <div className="bg-[#d9d9d9] h-[2.514px] relative shrink-0 w-[95.533px]" />
      <div className="bg-[#d9d9d9] h-[2.514px] relative shrink-0 w-[95.533px]" />
      <div className="bg-[#d9d9d9] h-[2.514px] relative shrink-0 w-[81.078px]" />
      <div className="bg-[#d9d9d9] h-[2.514px] relative shrink-0 w-full" />
    </div>
  );
}

function Frame22() {
  return (
    <div className="absolute content-stretch flex flex-col gap-[16.97px] items-start left-[9.43px] top-[15.71px] w-[101.19px]">
      <Frame21 />
      <Frame20 />
    </div>
  );
}

function Frame() {
  return (
    <div className="bg-white h-[173.468px] relative rounded-[12.57px] shrink-0 w-[120.674px]">
      <div className="overflow-clip relative rounded-[inherit] size-full">
        <Frame22 />
      </div>
      <div aria-hidden className="absolute border-[1.257px] border-[rgba(0,0,0,0.2)] border-solid inset-0 pointer-events-none rounded-[12.57px]" />
    </div>
  );
}

function Frame52() {
  return (
    <div className="content-stretch flex flex-col gap-[4.989px] items-start relative shrink-0">
      <Frame48 />
      <Frame />
    </div>
  );
}

function Frame24() {
  return (
    <div className="[word-break:break-word] content-stretch flex flex-col font-['Google_Sans_Code:Regular',sans-serif] font-normal gap-[3.771px] items-start leading-[normal] relative shrink-0 w-[80.449px]">
      <p className="relative shrink-0 text-[10.056px] text-black w-full">SOW</p>
      <p className="relative shrink-0 text-[#7c7c7c] text-[8.799px] tracking-[-0.9679px] w-full">DOCX</p>
    </div>
  );
}

function Frame25() {
  return (
    <div className="content-stretch flex flex-col gap-[3.771px] items-start relative shrink-0 w-full">
      <div className="bg-[#d9d9d9] h-[2.514px] relative shrink-0 w-full" />
      <div className="bg-[#d9d9d9] h-[2.514px] relative shrink-0 w-[89.877px]" />
      <div className="bg-[#d9d9d9] h-[2.514px] relative shrink-0 w-[95.533px]" />
      <div className="bg-[#518bfe] h-[2.514px] relative shrink-0 w-[81.078px]" />
      <div className="bg-[#518bfe] h-[2.514px] relative shrink-0 w-[59.08px]" />
      <div className="bg-[#d9d9d9] h-[2.514px] relative shrink-0 w-[81.078px]" />
      <div className="bg-[#d9d9d9] h-[2.514px] relative shrink-0 w-[60.965px]" />
      <div className="bg-[#d9d9d9] h-[2.514px] relative shrink-0 w-full" />
      <div className="bg-[#d9d9d9] h-[2.514px] relative shrink-0 w-[86.106px]" />
      <div className="bg-[#d9d9d9] h-[2.514px] relative shrink-0 w-[66.622px]" />
      <div className="bg-[#d9d9d9] h-[2.514px] relative shrink-0 w-[95.533px]" />
      <div className="bg-[#d9d9d9] h-[2.514px] relative shrink-0 w-[66.622px]" />
      <div className="bg-[#d9d9d9] h-[2.514px] relative shrink-0 w-[95.533px]" />
      <div className="bg-[#d9d9d9] h-[2.514px] relative shrink-0 w-[95.533px]" />
      <div className="bg-[#d9d9d9] h-[2.514px] relative shrink-0 w-[81.078px]" />
      <div className="bg-[#d9d9d9] h-[2.514px] relative shrink-0 w-full" />
    </div>
  );
}

function Frame23() {
  return (
    <div className="absolute content-stretch flex flex-col gap-[16.97px] items-start left-[9.43px] top-[15.96px] w-[101.19px]">
      <Frame24 />
      <Frame25 />
    </div>
  );
}

function Frame1() {
  return (
    <div className="bg-white h-[172.84px] relative rounded-[12.57px] shrink-0 w-[120.674px]">
      <div className="overflow-clip relative rounded-[inherit] size-full">
        <Frame23 />
      </div>
      <div aria-hidden className="absolute border-[1.257px] border-[rgba(0,0,0,0.2)] border-solid inset-0 pointer-events-none rounded-[12.57px]" />
    </div>
  );
}

function Frame27() {
  return (
    <div className="[word-break:break-word] content-stretch flex flex-col font-['Google_Sans_Code:Regular',sans-serif] font-normal gap-[3.771px] items-start leading-[normal] relative shrink-0 w-[80.449px]">
      <p className="relative shrink-0 text-[10.056px] text-black tracking-[-1.1062px] w-full">Security Policy</p>
      <p className="relative shrink-0 text-[#7c7c7c] text-[8.799px] tracking-[-0.9679px] w-full">PDF</p>
    </div>
  );
}

function Frame28() {
  return (
    <div className="content-stretch flex flex-col gap-[3.771px] items-start relative shrink-0 w-full">
      <div className="bg-[#d9d9d9] h-[2.514px] relative shrink-0 w-full" />
      <div className="bg-[#d9d9d9] h-[2.514px] relative shrink-0 w-[89.877px]" />
      <div className="bg-[#d9d9d9] h-[2.514px] relative shrink-0 w-[95.533px]" />
      <div className="bg-[#518bfe] h-[2.514px] relative shrink-0 w-[81.078px]" />
      <div className="bg-[#518bfe] h-[2.514px] relative shrink-0 w-full" />
      <div className="bg-[#d9d9d9] h-[2.514px] relative shrink-0 w-[81.078px]" />
      <div className="bg-[#d9d9d9] h-[2.514px] relative shrink-0 w-[60.965px]" />
      <div className="bg-[#d9d9d9] h-[2.514px] relative shrink-0 w-full" />
      <div className="bg-[#d9d9d9] h-[2.514px] relative shrink-0 w-[86.106px]" />
      <div className="bg-[#d9d9d9] h-[2.514px] relative shrink-0 w-[66.622px]" />
      <div className="bg-[#d9d9d9] h-[2.514px] relative shrink-0 w-[95.533px]" />
      <div className="bg-[#d9d9d9] h-[2.514px] relative shrink-0 w-[66.622px]" />
      <div className="bg-[#d9d9d9] h-[2.514px] relative shrink-0 w-[95.533px]" />
      <div className="bg-[#d9d9d9] h-[2.514px] relative shrink-0 w-[95.533px]" />
      <div className="bg-[#d9d9d9] h-[2.514px] relative shrink-0 w-[81.078px]" />
      <div className="bg-[#d9d9d9] h-[2.514px] relative shrink-0 w-full" />
    </div>
  );
}

function Frame26() {
  return (
    <div className="absolute content-stretch flex flex-col gap-[16.97px] items-start left-[9.43px] top-[15.58px] w-[101.19px]">
      <Frame27 />
      <Frame28 />
    </div>
  );
}

function Frame2() {
  return (
    <div className="bg-white h-[173.468px] relative rounded-[12.57px] shrink-0 w-[120.674px]">
      <div className="overflow-clip relative rounded-[inherit] size-full">
        <Frame26 />
      </div>
      <div aria-hidden className="absolute border-[1.257px] border-[rgba(0,0,0,0.2)] border-solid inset-0 pointer-events-none rounded-[12.57px]" />
    </div>
  );
}

function Frame9() {
  return (
    <div className="content-stretch drop-shadow-[6.914px_7.542px_5.782px_rgba(0,0,0,0.12)] flex flex-col gap-[24.265px] items-start relative shrink-0">
      <Frame52 />
      <Frame1 />
      <Frame2 />
    </div>
  );
}

function Frame12() {
  return (
    <div className="h-[418.57px] relative shrink-0 w-[94.171px]">
      <div className="absolute inset-[-1.2%_-5.34%_-1.2%_-4.11%]">
        <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 103.072 428.626">
          <g id="Frame 16">
            <path d={svgPaths.peda9a00} fill="var(--stroke-0, #518BFE)" id="Vector 11" />
            <path d={svgPaths.p281fc80} fill="var(--stroke-0, #518BFE)" id="Vector 12" />
            <path d={svgPaths.p375593f0} fill="var(--stroke-0, #518BFE)" id="Vector 13" />
            <path d={svgPaths.p2b0a5400} fill="var(--stroke-0, #518BFE)" id="Vector 14" />
            <path d={svgPaths.peb3300} fill="var(--stroke-0, #518BFE)" id="Vector 15" />
            <MessageDot path="M5 71 H18 C37 71 51 56 51 38 C51 20 66 5 98 5" delay={0} />
            <MessageDot path="M5 71 H18 C37 71 51 56 51 38 C51 20 66 5 98 5" delay={1.6} />
            <MessageDot path="M5 71 H15 C35 71 51 88 51 107 V153 C51 172 67 189 98 189" delay={0.45} />
            <MessageDot path="M5 71 H15 C35 71 51 88 51 107 V153 C51 172 67 189 98 189" delay={2.05} />
            <MessageDot path="M5 251 H20 C38 251 51 238 51 220 C51 203 66 189 98 189" delay={0.9} />
            <MessageDot path="M5 251 H20 C38 251 51 238 51 220 C51 203 66 189 98 189" delay={2.5} />
            <MessageDot path="M5 251 H15 C35 251 51 267 51 287 V316 C51 335 67 352 98 352" delay={1.35} />
            <MessageDot path="M5 251 H15 C35 251 51 267 51 287 V316 C51 335 67 352 98 352" delay={2.95} />
            <MessageDot path="M5 424 H15 C35 424 51 407 51 388 C51 368 67 352 98 352" delay={1.8} />
            <MessageDot path="M5 424 H15 C35 424 51 407 51 388 C51 368 67 352 98 352" delay={3.4} />
          </g>
        </svg>
      </div>
    </div>
  );
}

function Frame50() {
  return (
    <div className="content-stretch flex items-center justify-center overflow-clip relative shrink-0 w-[182.591px]">
      <p className="[word-break:break-word] font-['Inter:Regular',sans-serif] font-normal leading-[normal] not-italic relative shrink-0 text-[15.964px] text-black tracking-[-1.7561px] whitespace-nowrap">RETRIEVED PASSAGES</p>
    </div>
  );
}

function Frame29() {
  return (
    <div className="absolute content-stretch flex flex-col gap-[3.771px] h-[39.596px] items-start left-[23.99px] top-[23.71px] w-[133.244px]">
      <div className="bg-[#518bfe] h-[2.514px] relative shrink-0 w-[81.078px]" />
      <div className="bg-[#518bfe] h-[2.514px] relative shrink-0 w-full" />
      <div className="bg-[#d9d9d9] h-[2.514px] relative shrink-0 w-[66.622px]" />
      <div className="bg-[#d9d9d9] h-[2.514px] relative shrink-0 w-[95.533px]" />
      <div className="bg-[#d9d9d9] h-[2.514px] relative shrink-0 w-[95.533px]" />
      <div className="bg-[#d9d9d9] h-[2.514px] relative shrink-0 w-[95.533px]" />
    </div>
  );
}

function Frame3() {
  return (
    <div className="bg-white h-[87.816px] relative rounded-[12.57px] shrink-0 w-full">
      <div className="overflow-clip relative rounded-[inherit] size-full">
        <Frame29 />
      </div>
      <div aria-hidden className="absolute border-[1.257px] border-[rgba(0,0,0,0.2)] border-solid inset-0 pointer-events-none rounded-[12.57px]" />
    </div>
  );
}

function Frame49() {
  return (
    <div className="content-stretch flex flex-col gap-[9.978px] items-start relative shrink-0 w-full">
      <Frame50 />
      <Frame3 />
    </div>
  );
}

function Frame30() {
  return (
    <div className="absolute content-stretch flex flex-col gap-[3.771px] h-[39.596px] items-start left-[23.99px] top-[23.8px] w-[133.244px]">
      <div className="bg-[#518bfe] h-[2.514px] relative shrink-0 w-[81.078px]" />
      <div className="bg-[#518bfe] h-[2.514px] relative shrink-0 w-full" />
      <div className="bg-[#d9d9d9] h-[2.514px] relative shrink-0 w-[66.622px]" />
      <div className="bg-[#d9d9d9] h-[2.514px] relative shrink-0 w-[95.533px]" />
      <div className="bg-[#d9d9d9] h-[2.514px] relative shrink-0 w-[95.533px]" />
      <div className="bg-[#d9d9d9] h-[2.514px] relative shrink-0 w-[95.533px]" />
    </div>
  );
}

function Frame4() {
  return (
    <div className="bg-white h-[87.816px] relative rounded-[12.57px] shrink-0 w-full">
      <div className="overflow-clip relative rounded-[inherit] size-full">
        <Frame30 />
      </div>
      <div aria-hidden className="absolute border-[1.257px] border-[rgba(0,0,0,0.2)] border-solid inset-0 pointer-events-none rounded-[12.57px]" />
    </div>
  );
}

function Frame31() {
  return (
    <div className="absolute content-stretch flex flex-col gap-[3.771px] h-[39.596px] items-start left-[23.99px] top-[23.9px] w-[133.244px]">
      <div className="bg-[#518bfe] h-[2.514px] relative shrink-0 w-[81.078px]" />
      <div className="bg-[#518bfe] h-[2.514px] relative shrink-0 w-full" />
      <div className="bg-[#d9d9d9] h-[2.514px] relative shrink-0 w-[66.622px]" />
      <div className="bg-[#d9d9d9] h-[2.514px] relative shrink-0 w-[95.533px]" />
      <div className="bg-[#d9d9d9] h-[2.514px] relative shrink-0 w-[95.533px]" />
      <div className="bg-[#d9d9d9] h-[2.514px] relative shrink-0 w-[95.533px]" />
    </div>
  );
}

function Frame5() {
  return (
    <div className="bg-white h-[87.816px] relative rounded-[12.57px] shrink-0 w-full">
      <div className="overflow-clip relative rounded-[inherit] size-full">
        <Frame31 />
      </div>
      <div aria-hidden className="absolute border-[1.257px] border-[rgba(0,0,0,0.2)] border-solid inset-0 pointer-events-none rounded-[12.57px]" />
    </div>
  );
}

function Frame10() {
  return (
    <div className="content-stretch drop-shadow-[6.914px_7.542px_5.782px_rgba(0,0,0,0.12)] flex flex-col gap-[84.927px] items-start pb-[69.844px] relative shrink-0 w-[181.409px]">
      <Frame49 />
      <Frame4 />
      <Frame5 />
    </div>
  );
}

function Frame13() {
  return (
    <div className="h-[426.046px] relative shrink-0 w-[91.794px]">
      <svg className="absolute block inset-0 size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 91.7945 426.046">
        <g id="Frame 17">
          <path d={svgPaths.p3dc8b900} fill="var(--stroke-0, #518BFE)" id="Vector 6" />
          <path d={svgPaths.p2cbf3c80} fill="var(--stroke-0, #518BFE)" id="Vector 7" />
          <path d={svgPaths.p1a643b00} fill="var(--stroke-0, #518BFE)" id="Vector 8" />
          <MessageDot path="M0 27 H86" delay={0.2} duration={2.4} r={2.4} />
          <MessageDot path="M0 27 H86" delay={1.4} duration={2.4} r={2.4} />
          <MessageDot path="M0 198 H86" delay={0.75} duration={2.4} r={2.4} />
          <MessageDot path="M0 198 H86" delay={1.95} duration={2.4} r={2.4} />
          <MessageDot path="M0 369 H86" delay={1.3} duration={2.4} r={2.4} />
          <MessageDot path="M0 369 H86" delay={2.5} duration={2.4} r={2.4} />
        </g>
      </svg>
    </div>
  );
}

function Frame53() {
  return (
    <div className="content-stretch flex items-center justify-center overflow-clip relative shrink-0 w-[131.705px]">
      <p className="[word-break:break-word] font-['Inter:Regular',sans-serif] font-normal leading-[normal] not-italic relative shrink-0 text-[15.964px] text-black tracking-[-1.7561px] whitespace-nowrap">EVIDENCE</p>
    </div>
  );
}

function Group() {
  return (
    <div className="absolute inset-[8.33%_16.67%]" data-name="Group">
      <div className="absolute inset-[-3.75%_-4.69%]">
        <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 10.9991 13.5131">
          <g id="Group">
            <path d={svgPaths.p2378c300} id="Vector" stroke="var(--stroke-0, #518BFE)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="0.942762" />
            <path d={svgPaths.p8076900} id="Vector_2" stroke="var(--stroke-0, #518BFE)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="0.942762" />
          </g>
        </svg>
      </div>
    </div>
  );
}

function HugeiconsGoogleDoc() {
  return (
    <div className="overflow-clip relative shrink-0 size-[15.084px]" data-name="hugeicons:google-doc">
      <Group />
    </div>
  );
}

function Frame33() {
  return (
    <div className="[word-break:break-word] content-stretch flex flex-col font-['Google_Sans_Code:Regular',sans-serif] font-normal h-[21.998px] items-start leading-[normal] relative shrink-0 w-full">
      <p className="flex-[1_0_0] min-h-px relative text-[10.056px] text-black tracking-[-1.1062px] w-full">Vendor Agreement</p>
      <p className="relative shrink-0 text-[#aeaeae] text-[7.542px] tracking-[-0.8296px] w-full">Section 4.2</p>
    </div>
  );
}

function Frame34() {
  return (
    <div className="bg-[#e7efff] content-stretch flex items-center justify-center px-[1.886px] py-[1.257px] relative rounded-[3.771px] shrink-0">
      <p className="[word-break:break-word] font-['Google_Sans_Code:Regular',sans-serif] font-normal leading-[normal] relative shrink-0 text-[#518bfe] text-[7.542px] tracking-[-0.8296px] whitespace-nowrap">Evidence 01</p>
    </div>
  );
}

function Frame32() {
  return (
    <div className="absolute content-stretch flex flex-col gap-[5.657px] items-start left-[12.23px] top-[16.09px] w-[80.449px]">
      <HugeiconsGoogleDoc />
      <Frame33 />
      <Frame34 />
    </div>
  );
}

function Frame6() {
  return (
    <div className="bg-white h-[87.816px] relative rounded-[12.57px] shrink-0 w-full">
      <div className="overflow-clip relative rounded-[inherit] size-full">
        <Frame32 />
      </div>
      <div aria-hidden className="absolute border-[1.257px] border-[rgba(0,0,0,0.2)] border-solid inset-0 pointer-events-none rounded-[12.57px]" />
    </div>
  );
}

function Frame51() {
  return (
    <div className="content-stretch flex flex-col gap-[9.978px] items-start relative shrink-0 w-full">
      <Frame53 />
      <Frame6 />
    </div>
  );
}

function Group1() {
  return (
    <div className="absolute inset-[8.33%_16.67%]" data-name="Group">
      <div className="absolute inset-[-3.75%_-4.69%]">
        <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 10.9991 13.5131">
          <g id="Group">
            <path d={svgPaths.p20437c80} id="Vector" stroke="var(--stroke-0, #518BFE)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="0.942762" />
            <path d={svgPaths.p8076900} id="Vector_2" stroke="var(--stroke-0, #518BFE)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="0.942762" />
          </g>
        </svg>
      </div>
    </div>
  );
}

function HugeiconsGoogleDoc1() {
  return (
    <div className="overflow-clip relative shrink-0 size-[15.084px]" data-name="hugeicons:google-doc">
      <Group1 />
    </div>
  );
}

function Frame36() {
  return (
    <div className="[word-break:break-word] content-stretch flex flex-col font-['Google_Sans_Code:Regular',sans-serif] font-normal h-[21.998px] items-start relative shrink-0 w-[84.849px]">
      <p className="flex-[1_0_0] leading-[0] min-h-px relative text-[10.056px] text-black tracking-[-1.1062px] w-[86.734px]">
        <span className="leading-[normal] tracking-[-0.8px]">SOW</span>
        <span className="leading-[normal]">-Project Orion</span>
      </p>
      <p className="leading-[normal] min-w-full relative shrink-0 text-[#aeaeae] text-[7.542px] tracking-[-0.8296px] w-[min-content]">Section 3.1</p>
    </div>
  );
}

function Frame37() {
  return (
    <div className="bg-[#e7efff] content-stretch flex items-center justify-center px-[1.886px] py-[1.257px] relative rounded-[3.771px] shrink-0">
      <p className="[word-break:break-word] font-['Google_Sans_Code:Regular',sans-serif] font-normal leading-[normal] relative shrink-0 text-[#518bfe] text-[7.542px] tracking-[-0.8296px] whitespace-nowrap">Evidence 02</p>
    </div>
  );
}

function Frame35() {
  return (
    <div className="absolute content-stretch flex flex-col gap-[5.657px] items-start left-[12.23px] top-[16.19px] w-[86.734px]">
      <HugeiconsGoogleDoc1 />
      <Frame36 />
      <Frame37 />
    </div>
  );
}

function Frame7() {
  return (
    <div className="bg-white h-[87.816px] relative rounded-[12.57px] shrink-0 w-full">
      <div className="overflow-clip relative rounded-[inherit] size-full">
        <Frame35 />
      </div>
      <div aria-hidden className="absolute border-[1.257px] border-[rgba(0,0,0,0.2)] border-solid inset-0 pointer-events-none rounded-[12.57px]" />
    </div>
  );
}

function Group2() {
  return (
    <div className="absolute inset-[8.33%_16.67%]" data-name="Group">
      <div className="absolute inset-[-3.75%_-4.69%]">
        <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 10.9991 13.5131">
          <g id="Group">
            <path d={svgPaths.p31742980} id="Vector" stroke="var(--stroke-0, #518BFE)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="0.942762" />
            <path d={svgPaths.p8076900} id="Vector_2" stroke="var(--stroke-0, #518BFE)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="0.942762" />
          </g>
        </svg>
      </div>
    </div>
  );
}

function HugeiconsGoogleDoc2() {
  return (
    <div className="overflow-clip relative shrink-0 size-[15.084px]" data-name="hugeicons:google-doc">
      <Group2 />
    </div>
  );
}

function Frame39() {
  return (
    <div className="[word-break:break-word] content-stretch flex flex-col font-['Google_Sans_Code:Regular',sans-serif] font-normal h-[21.998px] items-start leading-[normal] relative shrink-0 w-full">
      <p className="flex-[1_0_0] min-h-px relative text-[10.056px] text-black tracking-[-1.1062px] w-full">Vendor Agreement</p>
      <p className="relative shrink-0 text-[#aeaeae] text-[7.542px] tracking-[-0.8296px] w-full">Section 2.4</p>
    </div>
  );
}

function Frame40() {
  return (
    <div className="bg-[#e7efff] content-stretch flex items-center justify-center px-[1.886px] py-[1.257px] relative rounded-[3.771px] shrink-0">
      <p className="[word-break:break-word] font-['Google_Sans_Code:Regular',sans-serif] font-normal leading-[normal] relative shrink-0 text-[#518bfe] text-[7.542px] tracking-[-0.8296px] whitespace-nowrap">Evidence 03</p>
    </div>
  );
}

function Frame38() {
  return (
    <div className="absolute content-stretch flex flex-col gap-[5.657px] items-start left-[12.23px] top-[13.77px] w-[80.449px]">
      <HugeiconsGoogleDoc2 />
      <Frame39 />
      <Frame40 />
    </div>
  );
}

function Frame8() {
  return (
    <div className="bg-white h-[87.816px] relative rounded-[12.57px] shrink-0 w-full">
      <div className="overflow-clip relative rounded-[inherit] size-full">
        <Frame38 />
      </div>
      <div aria-hidden className="absolute border-[1.257px] border-[rgba(0,0,0,0.2)] border-solid inset-0 pointer-events-none rounded-[12.57px]" />
    </div>
  );
}

function Frame15() {
  return (
    <div className="content-stretch drop-shadow-[6.914px_7.542px_5.782px_rgba(0,0,0,0.12)] flex flex-col gap-[84.927px] items-start pb-[37.915px] relative shrink-0 w-[132.879px]">
      <Frame51 />
      <Frame7 />
      <Frame8 />
    </div>
  );
}

function Frame14() {
  return (
    <div className="h-[355.596px] relative shrink-0 w-[93.593px]">
      <div className="absolute inset-[-0.27%_0]">
        <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 93.5936 357.482">
          <g id="Frame 20">
            <path d={svgPaths.pb840840} id="Vector 9" stroke="var(--stroke-0, #518BFE)" strokeWidth="1.88552" />
            <g id="Frame 18">
              <path d="M0 178.741H40.4415" id="Vector 16" stroke="var(--stroke-0, #518BFE)" strokeWidth="1.15547" />
              <g id="Frame 19">
                <path d={svgPaths.p12d92480} fill="var(--stroke-0, #518BFE)" id="Vector 10" />
              </g>
            </g>
            <path d={svgPaths.p3afea600} id="Vector 17" stroke="var(--stroke-0, #518BFE)" strokeWidth="1.88552" />
            <MessageDot path="M0 1 H24 C32 1 39 7 39 15 V179 H93" delay={0.4} duration={3} />
            <MessageDot path="M0 1 H24 C32 1 39 7 39 15 V179 H93" delay={1.9} duration={3} />
            <MessageDot path="M0 179 H93" delay={1} duration={2.2} />
            <MessageDot path="M0 179 H93" delay={2.1} duration={2.2} />
            <MessageDot path="M0 357 H24 C32 357 39 350 39 342 V179 H93" delay={1.6} duration={3} />
            <MessageDot path="M0 357 H24 C32 357 39 350 39 342 V179 H93" delay={3.1} duration={3} />
          </g>
        </svg>
      </div>
    </div>
  );
}

function Frame55() {
  return (
    <div className="content-stretch flex items-center justify-center overflow-clip relative shrink-0 w-[180.596px]">
      <p className="[word-break:break-word] font-['Inter:Regular',sans-serif] font-normal leading-[normal] not-italic relative shrink-0 text-[15.964px] text-black tracking-[-1.7561px] whitespace-nowrap">ANSWER</p>
    </div>
  );
}

function Group3() {
  return (
    <div className="grid-cols-[max-content] grid-rows-[max-content] inline-grid leading-[0] place-items-start relative shrink-0">
      <div className="col-1 ml-0 mt-0 relative row-1 size-[31.425px]">
        <svg className="absolute block inset-0 size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 31.4254 31.4254">
          <circle cx="15.7127" cy="15.7127" fill="var(--fill-0, #518BFE)" id="Ellipse 2" r="15.7127" />
        </svg>
      </div>
      <p className="[word-break:break-word] col-1 font-['Google_Sans_Code:Regular',sans-serif] font-normal leading-[normal] ml-[11.31px] mt-[5.03px] relative row-1 text-[16.97px] text-white tracking-[-1.8667px] whitespace-nowrap">D</p>
    </div>
  );
}

function Frame42() {
  return (
    <div className="content-stretch flex gap-[11.313px] items-center relative shrink-0">
      <Group3 />
      <p className="[word-break:break-word] font-['Google_Sans_Code:Regular',sans-serif] font-normal leading-[normal] relative shrink-0 text-[#518bfe] text-[13.827px] tracking-[-1.521px] w-[65.365px]">Agreement</p>
    </div>
  );
}

function Frame41() {
  return (
    <div className="content-stretch flex flex-col gap-[8.799px] items-start relative shrink-0 w-full">
      <Frame42 />
      <p className="[word-break:break-word] font-['Google_Sans_Code:Regular',sans-serif] font-normal leading-[normal] min-w-full relative shrink-0 text-[13.827px] text-black tracking-[-1.521px] w-[min-content]">Yes. The agreement allows subcontracting with prior written approval and requires vendors to meet the security standards outlined in the policy.</p>
    </div>
  );
}

function Group4() {
  return (
    <div className="absolute inset-[8.33%_16.67%]" data-name="Group">
      <div className="absolute inset-[-2.73%_-3.41%]">
        <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 14.7701 18.2269">
          <g id="Group">
            <path d={svgPaths.pff0a8c0} id="Vector" stroke="var(--stroke-0, #518BFE)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="0.942762" />
            <path d={svgPaths.p402100} id="Vector_2" stroke="var(--stroke-0, #518BFE)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="0.942762" />
          </g>
        </svg>
      </div>
    </div>
  );
}

function HugeiconsGoogleDoc3() {
  return (
    <div className="overflow-clip relative shrink-0 size-[20.741px]" data-name="hugeicons:google-doc">
      <Group4 />
    </div>
  );
}

function Frame46() {
  return (
    <div className="[word-break:break-word] content-stretch flex flex-col font-['Google_Sans_Code:Regular',sans-serif] font-normal h-[21.998px] items-start leading-[normal] relative shrink-0 w-[84.22px]">
      <p className="flex-[1_0_0] min-h-px relative text-[10.056px] text-black tracking-[-1.1062px] w-full">Vendor Agreement</p>
      <p className="relative shrink-0 text-[#aeaeae] text-[7.542px] tracking-[-0.8296px] w-full">Section 4.2</p>
    </div>
  );
}

function Frame45() {
  return (
    <div className="bg-[#ececec] relative rounded-[9.428px] shrink-0 w-full">
      <div className="content-stretch flex gap-[5.657px] items-start p-[5.028px] relative size-full">
        <HugeiconsGoogleDoc3 />
        <Frame46 />
      </div>
    </div>
  );
}

function Group5() {
  return (
    <div className="absolute inset-[8.33%_16.67%]" data-name="Group">
      <div className="absolute inset-[-2.73%_-3.41%]">
        <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 14.7701 18.2269">
          <g id="Group">
            <path d={svgPaths.p21fc0300} id="Vector" stroke="var(--stroke-0, #518BFE)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="0.942762" />
            <path d={svgPaths.p402100} id="Vector_2" stroke="var(--stroke-0, #518BFE)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="0.942762" />
          </g>
        </svg>
      </div>
    </div>
  );
}

function HugeiconsGoogleDoc4() {
  return (
    <div className="overflow-clip relative shrink-0 size-[20.741px]" data-name="hugeicons:google-doc">
      <Group5 />
    </div>
  );
}

function Frame57() {
  return (
    <div className="[word-break:break-word] content-stretch flex flex-col font-['Google_Sans_Code:Regular',sans-serif] font-normal h-[21.998px] items-start relative shrink-0 w-[99.933px]">
      <p className="flex-[1_0_0] leading-[0] min-h-px relative text-[10.056px] text-black tracking-[-0.3017px] w-[99.933px]">
        <span className="leading-[normal]">{`SOW - `}</span>
        <span className="leading-[normal] tracking-[-1.76px]">Project Orion</span>
      </p>
      <p className="leading-[normal] min-w-full relative shrink-0 text-[#aeaeae] text-[7.542px] tracking-[-0.8296px] w-[min-content]">Section 3.1</p>
    </div>
  );
}

function Frame56() {
  return (
    <div className="bg-[#ececec] relative rounded-[9.428px] shrink-0 w-full">
      <div className="content-stretch flex gap-[5.657px] items-start p-[5.028px] relative size-full">
        <HugeiconsGoogleDoc4 />
        <Frame57 />
      </div>
    </div>
  );
}

function Group6() {
  return (
    <div className="absolute inset-[8.33%_16.67%]" data-name="Group">
      <div className="absolute inset-[-2.73%_-3.41%]">
        <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 14.7701 18.2269">
          <g id="Group">
            <path d={svgPaths.p1231700} id="Vector" stroke="var(--stroke-0, #518BFE)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="0.942762" />
            <path d={svgPaths.p402100} id="Vector_2" stroke="var(--stroke-0, #518BFE)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="0.942762" />
          </g>
        </svg>
      </div>
    </div>
  );
}

function HugeiconsGoogleDoc5() {
  return (
    <div className="overflow-clip relative shrink-0 size-[20.741px]" data-name="hugeicons:google-doc">
      <Group6 />
    </div>
  );
}

function Frame59() {
  return (
    <div className="[word-break:break-word] content-stretch flex flex-col font-['Google_Sans_Code:Regular',sans-serif] font-normal h-[21.998px] items-start leading-[normal] relative shrink-0 w-[84.22px]">
      <p className="flex-[1_0_0] min-h-px relative text-[10.056px] text-black tracking-[-1.1062px] w-full">Security Policy</p>
      <p className="relative shrink-0 text-[#aeaeae] text-[7.542px] tracking-[-0.8296px] w-full">Section 2.4</p>
    </div>
  );
}

function Frame58() {
  return (
    <div className="bg-[#ececec] relative rounded-[9.428px] shrink-0 w-full">
      <div className="content-stretch flex gap-[5.657px] items-start p-[5.028px] relative size-full">
        <HugeiconsGoogleDoc5 />
        <Frame59 />
      </div>
    </div>
  );
}

function Frame44() {
  return (
    <div className="content-stretch flex flex-col gap-[5.028px] items-start relative shrink-0 w-full">
      <Frame45 />
      <Frame56 />
      <Frame58 />
    </div>
  );
}

function CarbonSecurity() {
  return (
    <div className="absolute inset-[7.27%_5.46%_5.45%_7.27%]" data-name="carbon:security">
      <svg className="absolute block inset-0 size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 30.1684 30.1684">
        <g id="carbon:security">
          <path d={svgPaths.p28c55f00} fill="var(--fill-0, #518BFE)" id="Vector" />
          <path d={svgPaths.pfb39d00} fill="var(--fill-0, #518BFE)" id="Vector_2" />
        </g>
      </svg>
    </div>
  );
}

function Group7() {
  return (
    <div className="absolute contents inset-[7.27%_5.46%_5.45%_7.27%]" data-name="Group">
      <CarbonSecurity />
    </div>
  );
}

function HugeiconsGoogleDoc6() {
  return (
    <div className="overflow-clip relative shrink-0 size-[34.568px]" data-name="hugeicons:google-doc">
      <Group7 />
    </div>
  );
}

function Frame61() {
  return (
    <div className="content-stretch flex flex-col h-[21.998px] items-start relative shrink-0 w-[84.22px]">
      <p className="[word-break:break-word] font-['Google_Sans_Code:Regular',sans-serif] font-normal h-[34.568px] leading-[0] relative shrink-0 text-[10.056px] text-black tracking-[-1.1062px] w-full">
        <span className="leading-[normal]">{`All answers are grounded `}</span>
        <span className="leading-[normal] text-[#518bfe]">in your documents.</span>
      </p>
    </div>
  );
}

function Frame60() {
  return (
    <div className="bg-[#ececec] h-[63.479px] relative rounded-[9.428px] shrink-0 w-full">
      <div className="flex flex-row justify-center size-full">
        <div className="content-stretch flex gap-[5.657px] items-start justify-center pb-[5.028px] pt-[10.685px] px-[5.028px] relative size-full">
          <HugeiconsGoogleDoc6 />
          <Frame61 />
        </div>
      </div>
    </div>
  );
}

function Frame43() {
  return (
    <div className="content-stretch flex flex-col gap-[17.598px] items-start relative shrink-0 w-[147.071px]">
      <Frame44 />
      <Frame60 />
    </div>
  );
}

function Frame11() {
  return (
    <div className="bg-white content-stretch flex flex-col gap-[33.939px] items-center overflow-clip px-[12.57px] py-[16.341px] relative rounded-[12.57px] shadow-[6.914px_7.542px_11.565px_0px_rgba(0,0,0,0.12)] shrink-0 w-[181.409px]">
      <Frame41 />
      <Frame43 />
    </div>
  );
}

function Frame54() {
  return (
    <div className="content-stretch flex flex-col gap-[9.978px] items-start justify-center relative shrink-0">
      <Frame55 />
      <Frame11 />
    </div>
  );
}

function Frame16() {
  return (
    <div className="absolute content-stretch flex items-center left-[560px] top-[90px]">
      <Frame9 />
      <Frame12 />
      <Frame10 />
      <Frame13 />
      <Frame15 />
      <Frame14 />
      <Frame54 />
    </div>
  );
}

function Frame64() {
  return (
    <div className="content-stretch flex flex-col gap-[19.398px] items-start relative shrink-0 w-[173.541px]">
      <p className="[word-break:break-word] font-['Google_Sans_Code:Regular',sans-serif] font-normal h-[64.486px] leading-[normal] min-w-full relative shrink-0 text-[67.108px] text-black tracking-[-7.3818px] w-[min-content]">Dhiti</p>
      <div className="h-0 relative shrink-0 w-[53.487px]">
        <div className="absolute inset-[-1.31px_0]">
          <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 53.4867 2.62139">
            <path d="M0 1.3107H53.4867" id="Vector 18" stroke="var(--stroke-0, #518BFE)" strokeWidth="2.62139" />
          </svg>
        </div>
      </div>
    </div>
  );
}

function Frame63() {
  return (
    <div className="content-stretch flex flex-col gap-[27.787px] items-start relative shrink-0 w-[367px]">
      <Frame64 />
      <div className="[word-break:break-word] font-['Google_Sans_Code:Regular',sans-serif] font-normal h-[83.885px] leading-[0] min-w-full relative shrink-0 text-[33.554px] text-black tracking-[-3.6909px] w-[min-content]">
        <p className="leading-[normal] mb-0">Document intelligence,</p>
        <p>
          <span className="leading-[normal]">{`grounded in `}</span>
          <span className="leading-[normal] text-[#518bfe]">truth.</span>
        </p>
      </div>
      <p className="[word-break:break-word] font-['Google_Sans_Code:Regular',sans-serif] font-normal h-[101.71px] leading-[normal] min-w-full relative shrink-0 text-[#828282] text-[25.165px] tracking-[-2.7682px] w-[min-content]">Dhiti connects your documents to your answers with clear evidence</p>
    </div>
  );
}

function Frame67() {
  return (
    <div className="h-[26.611px] relative shrink-0 w-[26.305px]">
      <svg className="absolute block inset-0 size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 26.3053 26.6112">
        <g id="Frame 51">
          <path d={svgPaths.p259cad00} id="Ellipse 1" stroke="var(--stroke-0, black)" strokeWidth="0.917628" />
          <circle cx="13.3059" cy="13.3056" id="Ellipse 2" r="4.89401" stroke="var(--stroke-0, black)" strokeWidth="0.917628" />
        </g>
      </svg>
    </div>
  );
}

function Frame68() {
  return (
    <div className="[word-break:break-word] content-stretch flex flex-col font-['Google_Sans_Code:Regular',sans-serif] font-normal gap-[3.802px] items-start leading-[normal] relative shrink-0 text-black w-[154.345px]">
      <p className="h-[19.388px] relative shrink-0 text-[18.248px] tracking-[-2.0072px] w-full">Retrieve</p>
      <p className="h-[19.388px] relative shrink-0 text-[9.124px] tracking-[-1.0036px] w-full">Find what matters across at your sources</p>
    </div>
  );
}

function Frame66() {
  return (
    <div className="absolute content-stretch flex gap-[17.107px] items-center left-[2.28px] top-[-0.92px]">
      <Frame67 />
      <Frame68 />
    </div>
  );
}

function Frame17() {
  return (
    <div className="h-[42.578px] relative shrink-0 w-[199.964px]">
      <Frame66 />
    </div>
  );
}

function Frame69() {
  return (
    <div className="[word-break:break-word] absolute content-stretch flex flex-col font-['Google_Sans_Code:Regular',sans-serif] font-normal gap-[3.802px] items-start leading-[normal] left-[45.62px] text-black top-[-0.92px] w-[154.345px]">
      <p className="h-[19.388px] relative shrink-0 text-[18.248px] tracking-[-2.0072px] w-full">Select</p>
      <p className="h-[19.388px] relative shrink-0 text-[9.124px] tracking-[-1.0036px] w-full">Dhiti identifies the most relevant passage.</p>
    </div>
  );
}

function Frame70() {
  return (
    <div className="absolute h-[25.573px] left-0 top-[7.45px] w-[25.829px]">
      <div className="absolute h-[22.248px] left-[1.53px] top-[1.79px] w-[22.504px]">
        <div aria-hidden className="absolute border-[0.511px] border-black border-dashed inset-[-0.256px] pointer-events-none" />
      </div>
      <div className="absolute bg-black left-[22.5px] size-[3.324px] top-0" />
      <div className="absolute bg-black left-0 size-[3.324px] top-[22.25px]" />
      <div className="absolute bg-black left-0 size-[3.324px] top-0" />
      <div className="absolute bg-black left-[22.5px] size-[3.324px] top-[22.25px]" />
    </div>
  );
}

function Frame18() {
  return (
    <div className="h-[42.578px] relative shrink-0 w-[199.964px]">
      <Frame69 />
      <Frame70 />
    </div>
  );
}

function Frame71() {
  return (
    <div className="[word-break:break-word] absolute content-stretch flex flex-col font-['Google_Sans_Code:Regular',sans-serif] font-normal gap-[3.802px] items-start leading-[normal] left-[45.62px] text-black top-[-0.92px] w-[154.345px]">
      <p className="h-[19.388px] relative shrink-0 text-[18.248px] tracking-[-2.0072px] w-full">Answer</p>
      <p className="h-[19.388px] relative shrink-0 text-[9.124px] tracking-[-1.0036px] w-full">Get a clear grounded answer with evidenced answer.</p>
    </div>
  );
}

function Frame19() {
  return (
    <div className="h-[42.578px] relative shrink-0 w-[199.964px]">
      <div className="absolute h-[25.471px] left-[2.28px] top-[9.35px] w-[25.178px]">
        <svg className="absolute block inset-0 size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 25.178 25.4707">
          <path d={svgPaths.p1da0f180} id="Ellipse 1" stroke="var(--stroke-0, black)" strokeWidth="0.76032" />
        </svg>
      </div>
      <div className="absolute h-[7.793px] left-[9.12px] top-[18.47px] w-[11.595px]">
        <div className="absolute inset-[-5.24%_-3.44%_-11.24%_-4.02%]">
          <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 12.4596 9.07722">
            <path d={svgPaths.p3ebe7780} id="Vector 19" stroke="var(--stroke-0, black)" strokeWidth="1.14048" />
          </svg>
        </div>
      </div>
      <Frame71 />
    </div>
  );
}

function Frame65() {
  return (
    <div className="content-stretch flex flex-col gap-[25px] h-[339px] items-start relative shrink-0 w-[391px]">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <img alt="" className="absolute h-[115.18%] left-[40%] max-w-none top-[-12%] w-[79.99%]" src={imgFrame60} />
      </div>
      <Frame17 />
      <Frame18 />
      <Frame19 />
    </div>
  );
}

function Frame62() {
  return (
    <div className="absolute content-stretch flex flex-col gap-[24.56px] items-start left-[20px] top-[69px] w-[390.728px]">
      <Frame63 />
      <Frame65 />
    </div>
  );
}

export default function Frame47() {
  return (
    <div className="bg-[#f7f7f7] relative size-full">
      <Frame16 />
      <Frame62 />
    </div>
  );
}
