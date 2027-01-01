import { Bot, Globe, Lock, Scale, ShieldCheck } from "lucide-react";
import type { LangKey } from "@/i18n";
import { t } from "@/i18n";

export function LegalComplianceView({ lang }: { lang: LangKey }) {
  const i = t(lang);
  const accentStyle = { color: "var(--ox-orange)", flexShrink: 0 };

  const sections = [
    {
      icon: <Globe size={18} strokeWidth={1.8} style={accentStyle} aria-hidden="true" />,
      title: i.legal.network_title,
      desc: i.legal.network_desc,
    },
    {
      icon: <Bot size={18} strokeWidth={1.8} style={accentStyle} aria-hidden="true" />,
      title: i.legal.ai_title,
      desc: i.legal.ai_desc,
    },
    {
      icon: <Lock size={18} strokeWidth={1.8} style={accentStyle} aria-hidden="true" />,
      title: i.legal.data_title,
      desc: i.legal.data_desc,
    },
    {
      icon: <Scale size={18} strokeWidth={1.8} style={accentStyle} aria-hidden="true" />,
      title: i.legal.license_title,
      desc: i.legal.license_desc,
    },
  ];

  return (
    <section className="ox-band">
      <div className="ox-frame">
        <div className="legal-ledger__wrap">
          <div className="legal-ledger__title">
            <ShieldCheck size={22} strokeWidth={1.8} style={accentStyle} aria-hidden="true" />
            <h2>{i.legal.title}</h2>
          </div>
          <p className="legal-ledger__subtitle">{i.legal.subtitle}</p>

          <div className="legal-ledger__items">
            {sections.map((section) => (
              <div key={section.title} className="legal-ledger__item">
                <div className="legal-ledger__item-inner">
                  {section.icon}
                  <div>
                    <h3>{section.title}</h3>
                    <p>{section.desc}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <p className="legal-ledger__disclaimer">{i.legal.disclaimer}</p>
        </div>
      </div>
    </section>
  );
}
