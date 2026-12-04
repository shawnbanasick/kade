import { useEffect } from 'react';
import { CodeXml, BookOpen, ChartNoAxesCombined, ClipboardList, ArrowUpRight } from 'lucide-react';

import StartImage from './StartImage';
import TranslationAttribution from './TranslationAttribution';
import { useTranslation } from 'react-i18next';
import factorState from '../GlobalState/factorState';
import QuinceIcon from './QuinceIcon';
import KenqIcon from './KenqIcon';

const ResourceCard = ({ resource }) => {
  const { t } = useTranslation();
  const Icon = resource.icon;

  return (
    <a
      href={resource.href}
      target="_blank"
      rel="noopener noreferrer"
      className="
        group flex items-start gap-4 rounded-lg
        border border-slate-200 bg-white p-5
        transition-all duration-200
        hover:border-slate-400 hover:shadow-sm
        focus-visible:outline-2
        focus-visible:outline-offset-2
        focus-visible:outline-slate-500
      "
    >
      <div
        className="
          flex h-11 w-11 shrink-0 items-center
          justify-center rounded-lg bg-slate-100
          text-[#345B70]
          transition-colors
          group-hover:bg-slate-200
        "
      >
        {/* <Icon size={22} strokeWidth={1.7} /> */}
        <Icon size={28} strokeWidth={1.5} />
      </div>

      <div className="min-w-0 flex-1">
        <h3 className="text-[16px] font-semibold text-slate-800">{t(resource.title)}</h3>

        <p className="mt-1 text-[13px] leading-relaxed text-slate-500">{t(resource.description)}</p>
      </div>

      <ArrowUpRight
        size={16}
        className="
          shrink-0 text-slate-400
          transition-transform duration-200
          group-hover:-translate-y-0.5
          group-hover:translate-x-0.5
        "
      />
    </a>
  );
};

const Start = () => {
  const { t, i18n } = useTranslation();

  const resources = [
    {
      title: 'User Manual',
      description: t('Documentation and analysis guidance'),
      href: 'https://github.com/shawnbanasick/kade/wiki',
      icon: BookOpen,
    },
    {
      title: 'KADE Home Page',
      description: t('Source code, releases and project information'),
      href: 'https://github.com/shawnbanasick/kade',
      icon: CodeXml,
    },
  ];

  const resources2 = [
    {
      title: 'Ken-Q Analysis',
      description: t('Browser-based Q methodology analysis'),
      href: 'https://shawnBanasick.github.io/ken-q-analysis/index.html',
      icon: KenqIcon,
    },
    {
      title: 'Quince',
      description: t('Multilingual online Q sorting'),
      href: 'https://quince-config.netlify.app/',
      icon: QuinceIcon,
    },
  ];

  const updateEigensTranslations = factorState((state) => state.updateEigensTranslations);

  useEffect(() => {
    updateEigensTranslations({
      eigenValuesTrans: t('Actual Eigenvalues'),
      explainedVarianceTrans: t('Explained Variance'),
      cumuExplainedVarianceTrans: t('Cumulative Explained Variance'),
      factorTrans2: t('Factor'),
      parallelMeansTrans: t('Parallel Analysis Means (5,000 iterations)'),
      parallel95Trans: t('Parallel Analysis 95th Percentile'),
    });
  }, [t, i18n.resolvedLanguage, updateEigensTranslations]);

  return (
    <main
      className="
        box-border min-w-0
        w-[calc(100vw-135px)]
        h-full overflow-auto
        bg-[#F5F6F8]
        font-sans text-slate-800
        animate-fadeIn
      "
    >
      <div
        className="
          flex flex-col mx-auto max-w-[1100px]
          px-6 py-8 lg:px-10
          h-full
        "
      >
        {/* Hero */}
        <section
          className="
        flex min-h-[220px] w-full
        flex-wrap items-center justify-between
        gap-6 rounded-xl
        border border-[#E0E5EA]
        bg-white px-10 py-8
        select-none
      "
        >
          {/* Title and description */}
          <div className="flex min-w-[240px] flex-1 flex-col">
            <h1
              className="
            text-[48px] font-bold
            leading-none tracking-tight
            text-[#263746]
          "
            >
              KADE
            </h1>

            <h2
              className="
            mt-3 text-[19px] font-medium
            text-[#536576]
          "
            >
              {t('Q Methodology Research Software')}
            </h2>

            <p className="mt-6 text-[16px] text-[#64748B]">
              {t('Version 2.0.1 - Released March 2027')}
            </p>

            <p className="mt-2 text-[13px] text-[#64748B]">
              {t('Visualize, analyze, and interpret Q methodology data.')}
            </p>
          </div>

          {/* Q-sort illustration */}
          <div
            className="
          flex w-[32%] min-w-[180px]
          items-center justify-center
        "
          >
            <StartImage />
          </div>
        </section>

        {/* Getting Started */}
        <section className="mt-8">
          <h2 className="text-xl font-semibold tracking-tight">{t('Getting Started')}</h2>

          <p className="mt-3 text-[15px] leading-7 text-slate-600">
            {t(
              'To begin a new analysis, import your Q-sort data using the navigation menu on the left. Follow the analysis workflow to identify, explore, and interpret your Q methodology data.'
            )}
          </p>
        </section>

        {/* Resources */}
        <section className="mt-10">
          <div className="mb-4">
            <h2 className="text-xl font-semibold tracking-tight">{t('Resources')}</h2>

            <p className="mt-1 text-sm text-slate-500">
              {t('Documentation and project information')}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {resources.map((resource) => (
              <ResourceCard key={resource.title} resource={resource} />
            ))}
          </div>
        </section>
        {/* Resources 2*/}
        <section className="mt-10">
          <div className="mb-4">
            <h2 className="text-xl font-semibold tracking-tight">
              {t('Other Q Methodology Resources')}
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {t('Complementary tools for Q methodology research')}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {resources2.map((resource) => (
              <ResourceCard key={resource.title} resource={resource} />
            ))}
          </div>
        </section>

        {/* Footer */}
        <footer
          className="
            mt-auto pt-10 text-sm text-slate-500
          "
        >
          <div
            className="
              flex flex-wrap items-center justify-between
              gap-4 border-t border-slate-200 pt-5
            "
          >
            <TranslationAttribution />

            <span className="text-xs text-slate-400">{t('Open-source research software')}</span>
          </div>
        </footer>
      </div>
    </main>
  );
};

export default Start;
