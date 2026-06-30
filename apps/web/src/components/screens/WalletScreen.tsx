"use client";

import { shareURL } from "@telegram-apps/sdk-react";
import { useEffect, useState } from "react";
import { useApp } from "../../lib/AppContext";
import { formatMoney } from "../../lib/format";
import type { ReferralsSummary, WalletSummary } from "../../types";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";
import { Input } from "../ui/Input";

type View = "main" | "history" | "withdraw";

export function WalletScreen() {
  const { t, api } = useApp();
  const [wallet, setWallet] = useState<WalletSummary | null>(null);
  const [referrals, setReferrals] = useState<ReferralsSummary | null>(null);
  const [view, setView] = useState<View>("main");
  const [amount, setAmount] = useState("");
  const [requisites, setRequisites] = useState("");
  const [withdrawSent, setWithdrawSent] = useState(false);

  async function load() {
    const [w, r] = await Promise.all([
      api<WalletSummary>("/api/wallet"),
      api<ReferralsSummary>("/api/referrals"),
    ]);
    setWallet(w);
    setReferrals(r);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api]);

  async function handleWithdraw() {
    await api("/api/wallet/withdraw", {
      method: "POST",
      body: JSON.stringify({ amount: Number(amount), requisites }),
    });
    setWithdrawSent(true);
    await load();
  }

  function handleShare() {
    if (!referrals?.shareLink) return;
    try {
      shareURL(referrals.shareLink);
    } catch {
      navigator.clipboard?.writeText(referrals.shareLink);
    }
  }

  if (!wallet) return <div className="p-4 text-sm text-[var(--ora-text-secondary)]">…</div>;

  if (view === "history") {
    return (
      <div className="p-4 pb-24">
        <button onClick={() => setView("main")} className="mb-4 text-sm text-[var(--ora-text-secondary)]">
          ‹ {t("onb_back")}
        </button>
        <h1 className="mb-4 text-2xl font-bold">{t("wallet_history_title")}</h1>
        {wallet.transactions.length === 0 && (
          <Card className="py-10 text-center text-sm text-[var(--ora-text-secondary)]">{t("wallet_no_transactions")}</Card>
        )}
        <div className="flex flex-col gap-2">
          {wallet.transactions.map((tx) => (
            <Card key={tx.id} className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">{tx.description ?? tx.type}</p>
                <p className="text-xs text-[var(--ora-text-secondary)]">{new Date(tx.createdAt).toLocaleDateString()}</p>
              </div>
              <span className={`font-bold ${tx.type === "credit" ? "text-[var(--ora-success)]" : "text-[var(--ora-text)]"}`}>
                {tx.type === "credit" ? "+" : "-"}
                {formatMoney(tx.amount, tx.currency)}
              </span>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (view === "withdraw") {
    return (
      <div className="p-4 pb-24">
        <button onClick={() => setView("main")} className="mb-4 text-sm text-[var(--ora-text-secondary)]">
          ‹ {t("onb_back")}
        </button>
        <Card>
          <p className="mb-1.5 text-xs font-medium text-[var(--ora-text-secondary)]">{t("wallet_withdraw_amount_label")}</p>
          <Input value={amount} onChange={(e) => setAmount(e.target.value.replace(/\D/g, ""))} inputMode="numeric" />
          <p className="mb-1.5 mt-3 text-xs font-medium text-[var(--ora-text-secondary)]">{t("withdrawal_requisites_label")}</p>
          <Input value={requisites} onChange={(e) => setRequisites(e.target.value)} />
          {withdrawSent ? (
            <p className="mt-3 text-center text-sm font-semibold text-[var(--ora-success)]">{t("wallet_withdraw_pending")}</p>
          ) : (
            <Button
              className="mt-3"
              onClick={handleWithdraw}
              disabled={!amount || Number(amount) > wallet.balance || !requisites.trim()}
            >
              {t("wallet_withdraw_submit")}
            </Button>
          )}
        </Card>
      </div>
    );
  }

  return (
    <div className="p-4 pb-24">
      <h1 className="mb-4 text-2xl font-bold">{t("nav_wallet")}</h1>

      <Card data-tour-id="wallet-balance">
        <p className="text-xs text-[var(--ora-text-secondary)]">{t("wallet_balance")}</p>
        <p className="mt-1 text-3xl font-black">{formatMoney(wallet.balance, wallet.currency)}</p>
        <div className="mt-4 flex gap-2">
          <Button onClick={() => setView("withdraw")}>↗ {t("wallet_withdraw")}</Button>
          <Button variant="secondary" onClick={() => setView("history")}>
            $ {t("wallet_history")}
          </Button>
        </div>
      </Card>

      <Card className="mt-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-xl">✨</span>
          <p className="font-semibold">{t("wallet_coins")}</p>
        </div>
        <p className="font-bold">
          {wallet.oraCoins} <span className="text-sm">Ø</span>
        </p>
      </Card>

      <Card className="mt-3">
        <div className="flex items-center gap-3">
          <span className="text-xl">👥</span>
          <div>
            <p className="font-semibold">{t("wallet_referrals")}</p>
            <p className="text-sm text-[var(--ora-text-secondary)]">
              {referrals && referrals.referredCount > 0
                ? t("wallet_referrals_count", { n: referrals.referredCount })
                : t("wallet_invite_first")}
            </p>
          </div>
        </div>
      </Card>

      <Button className="mt-3" variant="secondary" onClick={handleShare}>
        ⇗ {t("wallet_share_link")}
      </Button>
    </div>
  );
}
