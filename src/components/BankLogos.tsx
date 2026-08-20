import React, { useState } from "react";

export function getBankLogoSrc(bank: string): string | null {
  const norm = (bank || "").trim().toUpperCase();
  if (norm.includes("CBE") || norm.includes("COMMERCIAL")) {
    return "/logos/banks/cbe.png";
  }
  if (norm.includes("TELEBIRR") || norm.includes("TELE")) {
    return "/logos/payments/telebirr.png";
  }
  if (norm.includes("BOA") || norm.includes("ABYSSINIA")) {
    return "/logos/banks/bank_of_abyssinia.png";
  }
  if (norm.includes("AWASH")) {
    return "/logos/banks/awash_bank.png";
  }
  if (norm.includes("DASHEN")) {
    return "/logos/banks/dashen_bank.png";
  }
  if (norm.includes("HIBRET") || norm.includes("UNITED")) {
    return "/logos/banks/hibret_bank.png";
  }
  if (norm.includes("WEGAGEN")) {
    return "/logos/banks/wegagen_bank.png";
  }
  if (norm.includes("OROMIA") || norm.includes("COOP")) {
    return "/logos/banks/cooperative_bank_of_oromia.png";
  }
  if (norm.includes("AMHARA")) {
    return "/logos/banks/amhara_bank.png";
  }
  if (norm.includes("ZEMEN")) {
    return "/logos/banks/zemen_bank.png";
  }
  if (norm.includes("ABAY")) {
    return "/logos/banks/abay_bank.png";
  }
  if (norm.includes("BERHAN")) {
    return "/logos/banks/berhan_bank.png";
  }
  if (norm.includes("BUNNA")) {
    return "/logos/banks/bunna_bank.png";
  }
  if (norm.includes("ENAT")) {
    return "/logos/banks/enat_bank.png";
  }
  if (norm.includes("LION")) {
    return "/logos/banks/lion_international_bank.png";
  }
  if (norm.includes("NIB")) {
    return "/logos/banks/nib_international_bank.png";
  }
  if (norm.includes("SIINQEE")) {
    return "/logos/banks/siinqee_bank.png";
  }
  if (norm.includes("TSEDEY")) {
    return "/logos/banks/tsedey_bank.png";
  }
  if (norm.includes("TSEHAY")) {
    return "/logos/banks/tsehay_bank.png";
  }
  if (norm.includes("ZAMZAM")) {
    return "/logos/banks/zamzam_bank.png";
  }
  return null;
}

export function BankAccountLogo({
  bank,
  size = 38,
  className = "",
}: {
  bank: string;
  size?: number;
  className?: string;
}) {
  const [imgError, setImgError] = useState(false);
  const logoSrc = getBankLogoSrc(bank);

  if (logoSrc && !imgError) {
    return (
      <div
        className={`relative grid place-items-center rounded-xl bg-white p-1 shadow-sm shrink-0 overflow-hidden border border-slate-700/60 ${className}`}
        style={{ width: size, height: size }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={logoSrc}
          alt={`${bank} Official Logo`}
          width={size}
          height={size}
          className="h-full w-full object-contain"
          onError={() => setImgError(true)}
        />
      </div>
    );
  }

  // Fallback vector icon
  const norm = (bank || "").trim().toUpperCase();
  const isCash = norm.includes("CASH") || norm.includes("WALLET");

  return (
    <div
      className={`grid place-items-center rounded-xl shrink-0 ${
        isCash ? "bg-emerald-950/80 border border-emerald-500/30 text-emerald-400" : "bg-slate-800 border border-slate-700 text-indigo-400"
      } ${className}`}
      style={{ width: size, height: size }}
    >
      <span className="material-symbols-outlined" style={{ fontSize: size * 0.55 }}>
        {isCash ? "payments" : "account_balance"}
      </span>
    </div>
  );
}

export default BankAccountLogo;
