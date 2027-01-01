import type { LangKey } from "@/i18n";
import { changelogPath, docsPath, t } from "@/i18n";
import { getGitHubStars, getStableRelease, releasesUrl } from "@/consts";
import { filledIcon } from "@/lib/icons";
import { SiteShell } from "@/components/site/SiteShell";
import { SectionRail } from "@/components/site/SectionRail";
import { HeroSection, type QuickDownloadItem } from "./HeroSection";
import { ShowcaseSection, type ShowcaseFeature } from "./ShowcaseSection";
import { CommunitySection } from "./CommunitySection";
import { DownloadSection, type ResolvedPlatformSpec } from "./DownloadSection";

export async function LandingView({ lang }: { lang: LangKey }) {
  const i = t(lang);
  const d = i.download;
  const s = i.showcase;
  const w = i.workbench;

  const [stars, release] = await Promise.all([getGitHubStars(), getStableRelease()]);

  const assetHref = (suffix: string): string => {
    const filename = `OxideTerm_${release.version}_${suffix}`;
    if (release.assets.has(filename)) {
      return `${releasesUrl}/download/${release.tag}/${filename}`;
    }
    return "#download";
  };

  const quickDownloads: QuickDownloadItem[] = [
    { label: `macOS · ${d.apple_silicon}`, fmt: "DMG", href: assetHref("macos_arm64.dmg") },
    { label: `macOS · ${d.intel}`, fmt: "DMG", href: assetHref("macos_x64.dmg") },
    { label: `Windows · ${d.x64}`, fmt: "EXE", href: assetHref("windows_x64-setup.exe") },
    { label: `Windows · ${d.arm64}`, fmt: "EXE", href: assetHref("windows_arm64-setup.exe") },
    { label: `Linux · ${d.x64}`, fmt: "DEB", href: assetHref("linux_x64.deb") },
    { label: `Linux · ${d.x64}`, fmt: "RPM", href: assetHref("linux_x64.rpm") },
    { label: `Linux · ${d.x64}`, fmt: "AppImage", href: assetHref("linux_x64.AppImage") },
  ];

  const features: ShowcaseFeature[] = [
    {
      id: "workspace",
      num: "01",
      title: s.feat_01_title,
      desc: w.workspace_caption,
      points: w.workspace_points,
      src: "/images/screenshots/workspace.png",
    },
    {
      id: "sftp",
      num: "02",
      title: s.feat_02_title,
      desc: s.sftp_desc,
      points: s.feat_02_points,
      src: "/images/screenshots/sftp.png",
    },
    {
      id: "ide",
      num: "03",
      title: s.feat_03_title,
      desc: w.ide_caption,
      points: w.ide_points,
      src: "/images/screenshots/ide.png",
    },
    {
      id: "forwarding",
      num: "04",
      title: s.feat_04_title,
      desc: w.forwarding_caption,
      points: w.forwarding_points,
      src: "/images/screenshots/forwarding.png",
    },
    {
      id: "ai",
      num: "05",
      title: s.feat_05_title,
      desc: w.ai_caption,
      points: w.ai_points,
      src: "/images/screenshots/ai-poster.jpg",
      videoWebm: "/images/screenshots/ai.webm",
      videoMp4: "/images/screenshots/ai.mp4",
      poster: "/images/screenshots/ai-poster.jpg",
    },
  ];

  const rawPlatforms = [
    {
      id: "macos" as const,
      name: d.macos,
      iconHtml: filledIcon("apple", { size: 17 }),
      commands: ["brew install --cask oxideterm"],
      note: "",
      archGroups: [
        {
          id: "arm64",
          label: d.apple_silicon,
          items: [{ label: "DMG", suffix: "macos_arm64.dmg" }],
        },
        {
          id: "x64",
          label: d.intel,
          items: [{ label: "DMG", suffix: "macos_x64.dmg" }],
        },
      ],
    },
    {
      id: "windows" as const,
      name: d.windows,
      iconHtml: filledIcon("windows", { size: 16 }),
      commands: [
        "winget install AnalyseDeCircuit.OxideTerm",
        "scoop bucket add extras\nscoop install oxideterm",
      ],
      note: d.windows_note,
      archGroups: [
        {
          id: "x64",
          label: d.x64,
          items: [
            { label: ".exe", suffix: "windows_x64-setup.exe" },
            { label: "Portable (.zip)", suffix: "windows_x64_portable.zip" },
          ],
        },
        {
          id: "arm64",
          label: d.arm64,
          items: [
            { label: ".exe", suffix: "windows_arm64-setup.exe" },
            { label: "Portable (.zip)", suffix: "windows_arm64_portable.zip" },
          ],
        },
      ],
    },
    {
      id: "linux" as const,
      name: d.linux,
      iconHtml: filledIcon("linux", { size: 17 }),
      commands: [
        "yay -S oxideterm-bin",
        "nix run github:AnalyseDeCircuit/oxideterm",
      ],
      note: d.linux_note,
      archGroups: [
        {
          id: "x64",
          label: d.x64,
          items: [
            { label: ".deb", suffix: "linux_x64.deb" },
            { label: ".rpm", suffix: "linux_x64.rpm" },
            { label: "AppImage", suffix: "linux_x64.AppImage" },
            { label: ".tar.gz", suffix: "linux_x64_portable.tar.gz" },
          ],
        },
        {
          id: "arm64",
          label: d.arm64,
          items: [
            { label: ".deb", suffix: "linux_arm64.deb" },
            { label: ".rpm", suffix: "linux_arm64.rpm" },
            { label: "AppImage", suffix: "linux_arm64.AppImage" },
            { label: ".tar.gz", suffix: "linux_arm64_portable.tar.gz" },
          ],
        },
        {
          id: "riscv64",
          label: "RISC-V",
          items: [
            { label: ".deb", suffix: "linux_riscv64.deb" },
            { label: ".rpm", suffix: "linux_riscv64.rpm" },
            { label: ".tar.gz", suffix: "linux_riscv64_portable.tar.gz" },
          ],
        },
        {
          id: "loong64",
          label: "LoongArch",
          items: [
            { label: ".deb", suffix: "linux_loong64.deb" },
            { label: ".rpm", suffix: "linux_loong64.rpm" },
            { label: ".tar.gz", suffix: "linux_loong64_portable.tar.gz" },
          ],
        },
      ],
    },
  ];

  const platforms: ResolvedPlatformSpec[] = rawPlatforms.map(({ archGroups, ...platform }) => ({
    ...platform,
    archGroups: archGroups
      .map((group) => ({
        id: group.id,
        label: group.label,
        items: group.items.flatMap(({ label, suffix }) => {
          const filename = `OxideTerm_${release.version}_${suffix}`;
          return release.assets.has(filename)
            ? [{ label, url: `${releasesUrl}/download/${release.tag}/${filename}` }]
            : [];
        }),
      }))
      .filter((group) => group.items.length > 0),
  }));

  if (platforms.some((platform) => platform.archGroups.length === 0)) {
    throw new Error("Incomplete platform downloads for " + release.tag);
  }

  const chapters = [
    { id: "top", num: "00", label: "OxideTerm" },
    { id: "features", num: "01", label: i.nav.features },
    { id: "import", num: "02", label: i.nav.import },
    { id: "performance", num: "03", label: i.nav.performance },
    { id: "community", num: "04", label: i.nav.community },
    { id: "download", num: "05", label: i.hero.cta_download },
  ];

  return (
    <SiteShell lang={lang} pageRoute="home">
      <SectionRail chapters={chapters} />

      <HeroSection
        releaseTag={release.tag}
        lead={i.hero.lead}
        definition={i.hero.definition}
        ctaDownload={i.hero.cta_download}
        ctaDocs={i.hero.cta_docs}
        ctaStar={i.hero.cta_star}
        installerLabel={d.installer_label}
        pkgLabel={d.pkg_label}
        navFeatures={i.nav.features}
        docsHref={docsPath(lang)}
        stars={stars}
        quickDownloads={quickDownloads}
      />

      <ShowcaseSection
        lang={lang}
        features={features}
        importTitle={s.import_title}
        importShort={s.import_short}
        perfTitle={s.perf_title}
        perfDesc={s.perf_desc}
        perfTabMemory={s.perf_tab_memory}
        perfTabScrollback={s.perf_tab_scrollback}
      />

      <CommunitySection lang={lang} />

      <DownloadSection
        title={d.title}
        subtitle={d.subtitle}
        releaseTag={release.tag}
        changelogHref={changelogPath(lang)}
        changelogTitle={i.nav.changelog}
        detectedLabel={d.detected}
        copyLabel={d.copy}
        copiedLabel={d.copied}
        notesLabel={d.notes_label}
        requirements={d.requirements}
        allReleasesLabel={d.all_releases}
        allReleasesHref={`${releasesUrl}/tag/${release.tag}`}
        platforms={platforms}
      />
    </SiteShell>
  );
}
