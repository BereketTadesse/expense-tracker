"use client";

import React, { useState, useEffect } from "react";
import BrandMark from "@/components/BrandMark";

type Lang = "en" | "am";

interface OnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Lang;
  webhookUrl?: string;
  onCopyWebhook?: () => void;
}

export default function OnboardingModal({
  isOpen,
  onClose,
  lang = "en",
  webhookUrl = "https://expense-tracker-api-v5i6.onrender.com/api/webhook/sms?token=...",
  onCopyWebhook,
}: OnboardingModalProps) {
  const [step, setStep] = useState<number>(1);
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setCopied(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const totalSteps = 5;

  const handleCopy = () => {
    if (onCopyWebhook) {
      onCopyWebhook();
    } else if (webhookUrl) {
      navigator.clipboard.writeText(webhookUrl);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  const handleNext = () => {
    if (step < totalSteps) {
      setStep(step + 1);
    } else {
      onClose();
    }
  };

  const handlePrev = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/80 p-3 sm:p-4 backdrop-blur-md animate-in fade-in duration-200 overflow-y-auto">
      <div className="dash-card w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden border-indigo-500/30 bg-[#0d101a] shadow-2xl animate-in zoom-in-95 duration-200 my-auto">
        {/* Top Progress Header */}
        <div className="border-b border-slate-800 bg-[#090c14] px-4 sm:px-6 py-3 sm:py-4 shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5 sm:gap-3">
              <BrandMark size={26} />
              <div>
                <h2 className="text-xs sm:text-sm font-bold text-white tracking-tight">
                  {lang === "am" ? "የ SmartLedger ጀማሪ መመሪያ" : "SmartLedger Setup & Mobile App Guide"}
                </h2>
                <p className="text-[10px] text-slate-400">
                  {lang === "am" ? `ደረጃ ${step} ከ ${totalSteps}` : `Step ${step} of ${totalSteps}`}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="grid h-7 w-7 place-items-center rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white transition cursor-pointer"
              title="Close"
            >
              <span className="material-symbols-outlined text-[18px]">close</span>
            </button>
          </div>

          {/* Progress Indicator Bar */}
          <div className="mt-3 sm:mt-4 grid grid-cols-5 gap-1.5">
            {[1, 2, 3, 4, 5].map((s) => (
              <div
                key={s}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  s === step
                    ? "bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.6)]"
                    : s < step
                    ? "bg-emerald-500/80"
                    : "bg-slate-800"
                }`}
              />
            ))}
          </div>
        </div>

        {/* Content Area */}
        <div className="p-4 sm:p-8 overflow-y-auto flex-1 flex flex-col justify-between">
          {/* STEP 1: WELCOME */}
          {step === 1 && (
            <div className="space-y-5 animate-in fade-in duration-150">
              <div className="grid h-14 w-14 place-items-center rounded-2xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-400 shadow-lg">
                <span className="material-symbols-outlined text-[32px]">auto_awesome</span>
              </div>

              <div className="space-y-2">
                <h3 className="text-xl font-bold text-white tracking-tight">
                  {lang === "am" ? "እንኳን ወደ SmartLedger በደህና መጡ!" : "Welcome to SmartLedger!"}
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {lang === "am"
                    ? "SmartLedger ከኢትዮጵያ ንግድ ባንክ (CBE)፣ ቴሌብር (Telebirr)፣ አቢሲኒያ (BOA) እና አዋሽ ባንክ የሚደርሱዎትን የገንዘብ ዝውውር የኤስኤምኤስ መልዕክቶች በራስ-ሰር በመተርጎም ወጪዎን እና ገቢዎን በእውነተኛ ጊዜ ይመዘግባል።"
                    : "SmartLedger automatically converts your incoming bank SMS transaction alerts (CBE, Telebirr, BOA, Awash) into real-time ledger records, charts, and budget limits."}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3 text-center space-y-1">
                  <span className="material-symbols-outlined text-emerald-400 text-[22px]">sms</span>
                  <p className="text-xs font-semibold text-white">{lang === "am" ? "ራስ-ሰር ኤስኤምኤስ" : "100% Automatic"}</p>
                  <p className="text-[10px] text-slate-400">{lang === "am" ? "በእጅ መመዝገብ አያስፈልግም" : "No manual data entry"}</p>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3 text-center space-y-1">
                  <span className="material-symbols-outlined text-indigo-400 text-[22px]">account_balance</span>
                  <p className="text-xs font-semibold text-white">{lang === "am" ? "የባንክ ሂሳቦች" : "Multi-Bank Sync"}</p>
                  <p className="text-[10px] text-slate-400">{lang === "am" ? "CBE፣ ቴሌብር፣ አቢሲኒያ" : "CBE, Telebirr, Awash, BOA"}</p>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3 text-center space-y-1">
                  <span className="material-symbols-outlined text-rose-400 text-[22px]">notifications_active</span>
                  <p className="text-xs font-semibold text-white">{lang === "am" ? "የበጀት ማስጠንቀቂያ" : "Budget Alerts"}</p>
                  <p className="text-[10px] text-slate-400">{lang === "am" ? "የኢሜይል ማንቂያ በ 80%" : "Email trigger at 80% & 95%"}</p>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: DOWNLOAD & INSTALL APP */}
          {step === 2 && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="flex items-center gap-3">
                <div className="grid h-12 w-12 place-items-center rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
                  <span className="material-symbols-outlined text-[26px]">download</span>
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">
                    {lang === "am" ? "ደረጃ 1፡ የሞባይል አፑን ያውርዱ እና ይጫኑ" : "Step 1: Download & Install Android SMS Gateway"}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {lang === "am" ? "የባንክ መልዕክቶችን ወደ SmartLedger የሚያስተላልፍ ነፃ እና ክፍት የኮድ አፕሊኬሽን ነው።" : "Lightweight, open-source Android app that securely forwards your bank SMS."}
                  </p>
                </div>
              </div>

              {/* Download Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <a
                  href="https://github.com/bogkonstantin/android_income_sms_gateway_webhook/releases"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2.5 rounded-xl border border-indigo-500/40 bg-indigo-600/20 px-4 py-3 text-xs font-bold text-white hover:bg-indigo-600/30 transition shadow-lg"
                >
                  <span className="material-symbols-outlined text-[20px] text-indigo-400">android</span>
                  <div className="text-left">
                    <p className="font-bold">Download APK (GitHub)</p>
                    <p className="text-[10px] text-indigo-300 font-normal">Latest Direct Release</p>
                  </div>
                </a>

                <a
                  href="https://f-droid.org/packages/tech.bogomolov.incomingsmsgateway/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2.5 rounded-xl border border-slate-700 bg-slate-800/80 px-4 py-3 text-xs font-bold text-slate-200 hover:bg-slate-750 transition"
                >
                  <span className="material-symbols-outlined text-[20px] text-sky-400">store</span>
                  <div className="text-left">
                    <p className="font-bold">Get on F-Droid</p>
                    <p className="text-[10px] text-slate-400 font-normal">Open Source Store</p>
                  </div>
                </a>
              </div>

              {/* Android Warning Callout (CRITICAL) */}
              <div className="rounded-xl border border-amber-500/30 bg-amber-950/30 p-3.5 space-y-1.5">
                <div className="flex items-center gap-2 text-amber-400 font-semibold text-xs">
                  <span className="material-symbols-outlined text-[18px]">security_update_warning</span>
                  <span>{lang === "am" ? "ጠቃሚ የአንድሮይድ መጫኛ ማስታወሻ (" : "Android Installation Note:"} &quot;Install Anyway&quot;)</span>
                </div>
                <p className="text-xs text-amber-200/90 leading-relaxed">
                  {lang === "am" ? (
                    <>አፑን ሲጭኑ ስልክዎ <strong>&quot;Unsafe App&quot;</strong> ወይም <strong>&quot;Harmful App Blocked&quot;</strong> ካለዎት፤ <strong>&quot;More Details&quot; (ተጨማሪ ዝርዝር)</strong> የሚለውን ተጭነው <strong>&quot;Install Anyway&quot; (ለማንኛውም ጫን)</strong> የሚለውን ይምረጡ። አፑ 100% ክፍት የኮድ (Open-Source) እና አስተማማኝ ነው።</>
                  ) : (
                    <>If Android Play Protect displays an <strong>&quot;Unknown App&quot;</strong> or security warning, tap <strong>&quot;More Details&quot;</strong> and select <strong>&quot;Install Anyway&quot;</strong>. The app is 100% open-source and harmless.</>
                  )}
                </p>
              </div>
            </div>
          )}

          {/* STEP 3: COPY WEBHOOK URL */}
          {step === 3 && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="flex items-center gap-3">
                <div className="grid h-12 w-12 place-items-center rounded-xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-400">
                  <span className="material-symbols-outlined text-[26px]">key</span>
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">
                    {lang === "am" ? "ደረጃ 2፡ የ SmartLedger ዩአርኤል (Webhook URL) ይቅዱ" : "Step 2: Copy Your Unified Webhook URL"}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {lang === "am" ? "ይህ ዩአርኤል የባንክ መልዕክቶችን በቀጥታ ወደ አካውንትዎ ያገናኛል።" : "This unique secure URL securely connects your phone's SMS parser to your ledger account."}
                  </p>
                </div>
              </div>

              <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-950 p-4">
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  {lang === "am" ? "የእርስዎ ልዩ ዌብሁክ ዩአርኤል" : "Your Secret Webhook Endpoint"}
                </label>
                <div className="flex flex-col sm:flex-row items-stretch gap-2">
                  <input
                    type="text"
                    readOnly
                    value={webhookUrl}
                    className="input-field flex-1 font-mono text-xs text-indigo-300 select-all rounded-lg py-2 px-3 bg-slate-900 border border-slate-800"
                  />
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="auth-submit flex items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold cursor-pointer shrink-0 shadow-md"
                  >
                    <span className="material-symbols-outlined text-[16px]">
                      {copied ? "check" : "content_copy"}
                    </span>
                    <span>{copied ? (lang === "am" ? "ተቀድቷል!" : "Copied!") : (lang === "am" ? "ቅዳ" : "Copy URL")}</span>
                  </button>
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3 text-xs text-slate-300 space-y-1">
                <div className="flex items-center gap-1.5 text-emerald-400 font-semibold">
                  <span className="material-symbols-outlined text-[16px]">lock</span>
                  <span>{lang === "am" ? "ሚስጥራዊ ቁልፍ የተካተተበት" : "Secret API Key Embedded"}</span>
                </div>
                <p className="text-[11px] text-slate-400">
                  {lang === "am"
                    ? "የይለፍ ቃል ወይም ሚስጥራዊ ቁልፍ በዩአርኤሉ ውስጥ ተካቷል፤ የተለየ ኪይ ማስገባት አያስፈልግዎትም።"
                    : "Your secret user token is automatically embedded inside the URL. You only need to copy this single link into the app."}
                </p>
              </div>
            </div>
          )}

          {/* STEP 4: CONFIGURE THE ANDROID APP (+) */}
          {step === 4 && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="flex items-center gap-3">
                <div className="grid h-12 w-12 place-items-center rounded-xl bg-purple-500/15 border border-purple-500/30 text-purple-400">
                  <span className="material-symbols-outlined text-[26px]">add_circle</span>
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">
                    {lang === "am" ? "ደረጃ 3፡ በአፑ ውስጥ (+) ቁልፍን ተጭነው ደንብ ያስገቡ" : "Step 3: In the App, Tap (+) to Add Bank Rule"}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {lang === "am" ? "የባንክ ስም እና የገለበጡትን ዩአርኤል ያስቀምጡ።" : "Add forwarding rules for each Ethiopian bank (CBE, Telebirr, BOA, Awash)."}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                {/* Visual Step 1 */}
                <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="grid h-6 w-6 place-items-center rounded-full bg-indigo-600 text-[11px] font-bold text-white">
                      1
                    </span>
                    <p className="text-xs font-bold text-white">
                      {lang === "am" ? "የ (+) ምልክቱን ይጫኑ" : "Tap (+) & Enter Bank Name"}
                    </p>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    {lang === "am"
                      ? "አፑን ከፍተው ከታች ያለውን (+) ይጫኑ። በ \"Sender / Filter\" ቦታ የባንክ ስም (ለምሳሌ CBE፣ Telebirr፣ BOA ወይም AwashBank) ያስገቡ።"
                      : "Open Incoming SMS Gateway, tap (+). In the 'Sender / Filter' field, type your bank sender ID (e.g. CBE, Telebirr, BOA, AwashBank, 127)."}
                  </p>
                </div>

                {/* Visual Step 2 */}
                <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="grid h-6 w-6 place-items-center rounded-full bg-indigo-600 text-[11px] font-bold text-white">
                      2
                    </span>
                    <p className="text-xs font-bold text-white">
                      {lang === "am" ? "ዩአርኤሉን ለጥፈው ያስቀምጡ" : "Paste URL & Toggle Service ON"}
                    </p>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    {lang === "am"
                      ? "በ \"Webhook URL\" ቦታ የቀዱትን ዩአርኤል ለጥፈው Save ይበሉ። በመጨረሻም የአፑን Background Service ማብራትዎን ያረጋግጡ።"
                      : "In 'Webhook URL', paste your copied link and tap Save. Make sure the main switch at the top of the app is toggled ON."}
                  </p>
                </div>
              </div>

              {/* Supported Senders Cheat Sheet */}
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-xs space-y-1.5">
                <p className="text-[10px] uppercase font-mono text-slate-400">
                  {lang === "am" ? "የሚደገፉ የባንክ ስሞች (Sender Filters):" : "Supported Ethiopian Bank Filters:"}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  <span className="rounded bg-indigo-500/10 px-2 py-0.5 font-mono text-[11px] text-indigo-300 border border-indigo-500/20">CBE</span>
                  <span className="rounded bg-indigo-500/10 px-2 py-0.5 font-mono text-[11px] text-indigo-300 border border-indigo-500/20">Telebirr</span>
                  <span className="rounded bg-indigo-500/10 px-2 py-0.5 font-mono text-[11px] text-indigo-300 border border-indigo-500/20">BOA</span>
                  <span className="rounded bg-indigo-500/10 px-2 py-0.5 font-mono text-[11px] text-indigo-300 border border-indigo-500/20">AwashBank</span>
                  <span className="rounded bg-indigo-500/10 px-2 py-0.5 font-mono text-[11px] text-indigo-300 border border-indigo-500/20">127</span>
                </div>
              </div>
            </div>
          )}

          {/* STEP 5: ALL SET & EXPLORE */}
          {step === 5 && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="grid h-14 w-14 place-items-center rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 shadow-lg">
                <span className="material-symbols-outlined text-[32px]">check_circle</span>
              </div>

              <div className="space-y-2">
                <h3 className="text-xl font-bold text-white tracking-tight">
                  {lang === "am" ? "እንኳን ደስ አለዎት! ዝግጁ ነዎት!" : "You're All Set & Ready to Go!"}
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {lang === "am"
                    ? "ከአሁን በኋላ ማንኛውም የገንዘብ ዝውውር ሲፈጽሙ ስልክዎ መልዕክት እንደደረሰው ወዲያውኑ በ SmartLedger ዳሽቦርድ ላይ ይመዘገባል።"
                    : "Whenever you make a transaction or receive funds, your Android app forwards the SMS in milliseconds, automatically updating your ledger and charts."}
                </p>
              </div>

              <div className="rounded-xl border border-indigo-500/20 bg-indigo-950/30 p-4 space-y-2">
                <div className="flex items-center gap-2 text-indigo-300 font-semibold text-xs">
                  <span className="material-symbols-outlined text-[18px]">help_outline</span>
                  <span>{lang === "am" ? "መመሪያውን በድጋሚ ለማየት:" : "Need to view this guide again?"}</span>
                </div>
                <p className="text-xs text-slate-400">
                  {lang === "am"
                    ? "በማንኛውም ጊዜ ወደ \"ቅንብሮች\" (Settings) በመሄድ ወይም ከላይ የጥያቄ ምልክቱን በመጫን ይህንን መመሪያ እንደገና መክፈት ይችላሉ።"
                    : "You can reopen this setup guide anytime by clicking 'Replay Setup Guide' inside Settings or clicking the Help icon in the top navigation."}
                </p>
              </div>
            </div>
          )}

          {/* Bottom Action Footer */}
          <div className="flex items-center justify-between border-t border-slate-800 pt-5 mt-4">
            <div>
              {step > 1 ? (
                <button
                  type="button"
                  onClick={handlePrev}
                  className="flex items-center gap-1 text-xs font-medium text-slate-400 hover:text-white transition cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]">chevron_left</span>
                  <span>{lang === "am" ? "ወደኋላ" : "Previous"}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onClose}
                  className="text-xs font-medium text-slate-500 hover:text-slate-300 transition cursor-pointer"
                >
                  {lang === "am" ? "ዝለል (Skip)" : "Skip Tour"}
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleNext}
                className="auth-submit flex items-center gap-1.5 rounded-lg px-5 py-2 text-xs font-semibold cursor-pointer shadow-lg"
              >
                <span>
                  {step === totalSteps
                    ? (lang === "am" ? "ዳሽቦርዱን ጀምር 🚀" : "Start Using SmartLedger 🚀")
                    : (lang === "am" ? "ቀጣይ ደረጃ →" : "Next Step →")}
                </span>
                {step < totalSteps && (
                  <span className="material-symbols-outlined text-[15px]">arrow_forward</span>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
