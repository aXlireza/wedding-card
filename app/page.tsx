"use client";

import { useState, useEffect } from "react";
import { motion, useMotionValue, useAnimation, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { Button } from "@/components/ui/button";

const invitation = {
  id: "wedding-001",
  inviteeId: "user-xyz",
  brideName: "Samira",
  groomName: "Amir",
  eventDate: new Date("2025-10-05T18:30:00"),
  carouselImages: [
    { src: "/img/ChatGPT Image Jul 29, 2025, 11_29_10 AM.png", alt: "Samira & Amir 1" },
    { src: "/img/ChatGPT Image Aug 1, 2025, 01_27_51 AM.webp", alt: "Samira & Amir 2" },
    { src: "/img/project.png", alt: "Samira & Amir 3" },
  ],
  storyEN: "Two hearts become one, and we want you to be a part of this magical moment.",
  storyFA: "پنجم تیر ماه هزار و چهارصد و سه قلب ما دوتا با هم یکی میشه...",
  backgroundSection: {
    image: "/img/ChatGPT Image Aug 1, 2025, 01_27_51 AM.webp",
    leftText: "05\n04\n03",
    rightText: "Please grace us with your presence..."
  },
  imageSection1: "/img/ChatGPT Image Jul 29, 2025, 11_29_10 AM.png",
  attendRequest: "Will you attend?",
  imageSection2: "/img/ChatGPT Image Aug 1, 2025, 01_27_51 AM.webp"
};

function useCountdown(target: Date) {
  const calc = () => {
    const now = Date.now(), dist = target.getTime() - now;
    return {
      days: Math.max(0, Math.floor(dist / (1000 * 60 * 60 * 24))),
      hours: Math.max(0, Math.floor((dist / (1000 * 60 * 60)) % 24)),
      mins: Math.max(0, Math.floor((dist / (1000 * 60)) % 60)),
      secs: Math.max(0, Math.floor((dist / 1000) % 60)),
    };
  };
  const [left, setLeft] = useState(calc());
  useEffect(() => { const id = setInterval(() => setLeft(calc()), 1000); return () => clearInterval(id); }, []);
  return left;
}

const RibbonEnvelope = ({ onOpen }: { onOpen: () => void }) => {
  const x = useMotionValue(0);
  const controls = useAnimation();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleDragEnd = (_: any, info: any) => {
    if (info.point.x > 220) controls.start({ x: "100%", transition: { duration: 0.6 } }).then(onOpen);
    else controls.start({ x: 0 });
  };
  return (
    <motion.div className="fixed inset-0 z-50 bg-gradient-to-br from-rose-200 via-rose-50 to-white flex items-center justify-center" exit={{ opacity: 0 }}>
      <motion.div className="relative w-80 h-52 rounded-3xl bg-white shadow-xl flex items-center justify-center">
        <motion.div drag="x" style={{ x }} dragConstraints={{ left: 0, right: 300 }} onDragEnd={handleDragEnd} animate={controls} className="absolute inset-y-0 left-0 w-20 bg-rose-600 text-white flex items-center justify-center cursor-grab">OPEN</motion.div>
        <span className="font-serif text-xl">{invitation.brideName} & {invitation.groomName}</span>
      </motion.div>
    </motion.div>
  );
};

const ImageTrio = ({ images }: { images: { src: string; alt: string }[] }) => (
  <div className="flex flex-col sm:flex-row justify-center items-center gap-0 px-4 py-10">
    {images.map((img, idx) => (
      <div
        key={img.src}
        className={`relative w-full h-72 overflow-hidden rounded-xl shadow-lg ${
          idx === 1 ? "z-10 -mx-10" : "opacity-80 scale-70"
        }`}
      >
        <Image src={img.src} alt={img.alt} fill className="object-cover" />
      </div>
    ))}
  </div>
);

const BackgroundSection = ({ data }: { data: typeof invitation.backgroundSection }) => (
  <motion.div className="relative text-white h-full">
    <Image src={data.image} alt={data.rightText} width={1920} height={1080} className="w-full h-auto object-cover" />
    <article className="z-10 w-full h-full bg-black/40 flex absolute top-0">
      <div className="w-1/4 lg:w-1/6 h-full bg-black/50 flex text-9xl lg:text-8xl font-black items-center justify-center whitespace-pre-wrap">{data.leftText}</div>
      <div className="flex-1 flex items-center justify-center text-center px-6">
        <p className="text-lg md:text-xl leading-relaxed bg-black/30 p-4 rounded-md max-w-xl">{data.rightText}</p>
      </div>
    </article>
  </motion.div>
);

const Countdown = ({ date }: { date: Date }) => {
  const countdownData = useCountdown(date);
  return (
    <div className="text-center py-12 space-y-4">
      <div className="flex justify-center space-x-6 text-4xl font-semibold">
        {Object.values(countdownData).map((v, i) => <p key={i} className="w-16 flex flex-col">
          <span>{v.toString().padStart(2, '0')}</span>
          <span className="text-sm">{Object.keys(countdownData)[i]}</span>
        </p>)}
      </div>
      <p className="text-gray-600">to {date.toDateString()}</p>
    </div>
  );
};

const ImageSection = ({ src }: { src: string }) => (
  <motion.div className="w-full relative">
    <Image src={src} alt="" width={1920} height={1080} className="w-full h-auto object-cover" />
  </motion.div>
);

const mockRSVPApi = {
  getStatus: async (inviteeId: string, weddingId: string) => {
    await new Promise(r => setTimeout(r, 500));
    return JSON.parse(localStorage.getItem(`rsvp-${weddingId}-${inviteeId}`) || "null");
  },
  submit: async (inviteeId: string, weddingId: string, answer: boolean) => {
    await new Promise(r => setTimeout(r, 500));
    localStorage.setItem(`rsvp-${weddingId}-${inviteeId}`, JSON.stringify(answer));
    return true;
  },
};

const RSVP = () => {
  const [answer, setAnswer] = useState<null | boolean>(null);

  useEffect(() => {
    mockRSVPApi.getStatus(invitation.inviteeId, invitation.id)
      .then(ans => typeof ans === "boolean" && setAnswer(ans));
  }, []);

  const submit = async (ans: boolean) => {
    setAnswer(ans);
    await mockRSVPApi.submit(invitation.inviteeId, invitation.id, ans);
  };

  return (
    <div className="text-center py-10 space-y-6">
      <p className="text-xl">{invitation.attendRequest}</p>
      <div className="flex justify-center space-x-4 flex-row">
        <Button className={`cursor-pointer w-1/3 ${answer === true ? 'bg-green-500/50 border-green-500 hover:bg-green-500/60' : ''}`} onClick={() => submit(true)}>Yes</Button>
        <Button className={`cursor-pointer w-1/3 ${answer === false ? 'bg-red-500/50 border-red-500 hover:bg-red-500/60' : ''}`} onClick={() => submit(false)}>No</Button>
      </div>
    </div>
  );
};

export default function WeddingInvitationPage() {
  const [opened, setOpened] = useState(false);
  return (
    <>
      <AnimatePresence>{!opened && <RibbonEnvelope onOpen={() => setOpened(true)} />}</AnimatePresence>
      <main className={`${opened ? '' : 'pointer-events-none h-screen overflow-hidden'}`}>
        <section className="text-center py-9">
          <h1 className="text-8xl font-black italic font-cursive">{invitation.brideName} & {invitation.groomName}</h1>
        </section>
        <ImageTrio images={invitation.carouselImages} />
        <BackgroundSection data={invitation.backgroundSection} />
        <Countdown date={invitation.eventDate} />
        <ImageSection src={invitation.imageSection1} />
        <RSVP />
        <ImageSection src={invitation.imageSection2} />
        <footer className="py-8 text-center text-sm text-gray-400">Built with love by DiD Studio</footer>
      </main>
    </>
  );
}
