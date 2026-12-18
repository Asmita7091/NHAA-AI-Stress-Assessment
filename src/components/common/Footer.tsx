import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, PhoneCall, HelpCircle, Lock, HeartHandshake } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export const Footer: React.FC = () => {
  const { t } = useLanguage();

  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800 pt-12 pb-8 mt-auto">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
          {/* Col 1 */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded bg-gov-red text-white font-bold flex items-center justify-center text-sm">
                NH
              </div>
              <span className="font-extrabold text-white text-lg">{t('portalTitle')}</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              {t('footerDesc')}
            </p>
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-400 bg-slate-800/80 p-2.5 rounded-lg border border-slate-700">
              <PhoneCall className="w-4 h-4 text-gov-red shrink-0" />
              <span>{t('footerTollFree')}</span>
            </div>
          </div>

          {/* Col 2 */}
          <div>
            <h5 className="text-xs font-bold uppercase tracking-wider text-white mb-3 flex items-center gap-1.5">
              <HeartHandshake className="w-4 h-4 text-gov-red" /> {t('footerVictimServices')}
            </h5>
            <ul className="space-y-2 text-xs">
              <li><Link to="/public/assessment" className="hover:text-white transition-colors">{t('startAssessment')}</Link></li>
              <li><Link to="/public/assessment/voice" className="hover:text-white transition-colors">{t('voiceAssessment')}</Link></li>
              <li><Link to="/public/support" className="hover:text-white transition-colors">{t('teleCounselling')}</Link></li>
              <li><Link to="/public/support" className="hover:text-white transition-colors">{t('legalAid')}</Link></li>
            </ul>
          </div>

          {/* Col 3 */}
          <div>
            <h5 className="text-xs font-bold uppercase tracking-wider text-white mb-3 flex items-center gap-1.5">
              <Lock className="w-4 h-4 text-gov-red" /> {t('footerGovernance')}
            </h5>
            <ul className="space-y-2 text-xs">
              <li><Link to="/privacy" className="hover:text-white transition-colors">{t('privacyInformedConsent')}</Link></li>
              <li><Link to="/help" className="hover:text-white transition-colors">{t('howItWorksTitle')}</Link></li>
              <li><Link to="/login" className="hover:text-white transition-colors">{t('officialLogin')}</Link></li>
              <li><Link to="/emergency" className="hover:text-white transition-colors">{t('emergencySOS')}</Link></li>
            </ul>
          </div>

          {/* Col 4 */}
          <div>
            <h5 className="text-xs font-bold uppercase tracking-wider text-white mb-3 flex items-center gap-1.5">
              <HelpCircle className="w-4 h-4 text-gov-red" /> {t('footerHackathon')}
            </h5>
            <p className="text-xs text-slate-400 leading-relaxed mb-3">
              {t('footerProblemStatement')}
            </p>
            <div className="text-[11px] text-slate-500 border-t border-slate-800 pt-3">
              Designed for public safety, confidentiality, and seamless officer-counsellor workflow integration.
            </div>
          </div>
        </div>

        {/* Legal Disclaimer */}
        <div className="border-t border-slate-800 pt-6 mt-6 bg-slate-950/50 p-4 rounded-xl text-[11px] text-slate-400 text-center leading-relaxed">
          <p className="font-semibold text-slate-300 mb-1">{t('footerNoticeTitle')}</p>
          {t('footerNoticeBody')}
        </div>

        <div className="mt-6 text-center text-xs text-slate-500">
          {t('footerAllRights')}
        </div>
      </div>
    </footer>
  );
};
