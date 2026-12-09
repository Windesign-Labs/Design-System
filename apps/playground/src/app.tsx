import { lazy, Suspense } from "react";
import { RouterProvider } from "react-aria-components";
import { Skeleton, SkipLink, Toaster } from "@agenticuix/react";
import { GROUPS } from "./showcase/catalog";
import type { Group } from "./showcase/catalog";
import { DocsSidebar } from "./site/docs-nav";
import { AiPage } from "./site/ai-page";
import { BlogIndex, BlogPostPage } from "./site/blog-page";
import { DocsPage } from "./site/docs";
import { PricingPage } from "./site/pricing";
import { HelpPage } from "./site/help-page";
import { HomePage } from "./site/landing";
import { ComingSoonPage } from "./site/coming-soon";
import type { ComingSoonVariant } from "./site/coming-soon";
import { FeaturedScreen } from "./site/dashboard-showcase";
import { ContentsPage, DetailPage, MissingPage, sectionCrumbs } from "./site/pages";
import { COMPONENT_GROUPS, isDocsRoute, navigate, useRoute } from "./site/routes";
import { useHeadTags } from "./site/seo";
import { SiteFooter } from "./site/site-footer";
import { SiteHeader } from "./site/site-header";

// The icon library carries all 1,374 icons, so it and My account (which shows them) load on their own.
const IconsPage = lazy(() => import("./site/icons-page").then((m) => ({ default: m.IconsPage })));
const ConvertPage = lazy(() => import("./convert/convert-page").then((m) => ({ default: m.ConvertPage })));
const AccountPage = lazy(() => import("./site/account-page").then((m) => ({ default: m.AccountPage })));

/** While a lazy page loads: its shape, not a spinner. */
function PageSkeleton() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-5 py-10 sm:px-8">
      <Skeleton className="h-10 w-48" />
      <Skeleton className="h-5 w-full max-w-xl" />
      <Skeleton className="h-64 w-full" />
    </div>
  );
}

/** Lead paragraphs for the group overview pages that say more than the group's blurb. */
const SECTION_LEAD: Partial<Record<Group, string>> = {
  Foundations: "The tokens every component is built from (colour, type, space, corners, depth and motion) and how theming works, read live from the token bridge.",
  Blocks: "Larger pieces made from the components: agent tools, data views, settings and navigation, ready to drop into a screen.",
  Charts: "Chart cards on one shell and one palette, each with a written description of its data.",
  Templates: "Whole screens assembled from blocks and charts. They fit whatever space they're given.",
};

/** Templates lead with a live sample app built from the same components: Mica, running for real. */
function LiveSample() {
  return (
    <section aria-labelledby="live-sample" className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 id="live-sample" className="text-title-md-strong text-fg">
          Live sample app
        </h2>
        <p className="text-body-md text-pretty text-fg-secondary">
          Mica, an AI assistant workspace made only from Agentic DS components. Click through it here, or open it full screen. The name and the data are made up.
        </p>
      </div>
      <FeaturedScreen slug="assistant" />
    </section>
  );
}

export function App() {
  const route = useRoute();
  useHeadTags(route);

  if (window.location.pathname === "/soon-preview") {
    const v = (new URLSearchParams(window.location.search).get("v") ?? "orbit") as ComingSoonVariant;
    return <ComingSoonPage variant={v} />;
  }

  // The coming-soon page is the whole screen: no header, no footer.
  if (route.kind === "soon") return <ComingSoonPage />;

  let page;
  if (route.kind === "home") page = <HomePage />;
  else if (route.kind === "index")
    page = (
      <ContentsPage
        groups={COMPONENT_GROUPS}
        crumbs={[{ label: "Components" }]}
        title="Components"
        lead="The controls and patterns everything else is made from, grouped by what they do. Every card is the live component; open one for its page."
      />
    );
  else if (route.kind === "section") {
    const lead = SECTION_LEAD[route.group] ?? GROUPS.find((g) => g.name === route.group)?.blurb ?? "";
    page = (
      <ContentsPage
        key={route.group}
        groups={[route.group]}
        crumbs={sectionCrumbs(route.group)}
        title={route.group}
        lead={lead}
        featured={route.group === "Templates" ? <LiveSample /> : undefined}
      />
    );
  } else if (route.kind === "detail") page = <DetailPage key={route.entry.slug} entry={route.entry} />;
  else if (route.kind === "ai") page = <AiPage />;
  else if (route.kind === "docs") page = <DocsPage key={route.page.slug} page={route.page} />;
  else if (route.kind === "pricing") page = <PricingPage />;
  else if (route.kind === "help") page = <HelpPage />;
  else if (route.kind === "blog") page = <BlogIndex />;
  else if (route.kind === "post") page = <BlogPostPage key={route.post.slug} post={route.post} />;
  else if (route.kind === "icons")
    page = (
      <Suspense fallback={<PageSkeleton />}>
        <IconsPage view={route.view} slug={route.slug} />
      </Suspense>
    );
  else if (route.kind === "account")
    page = (
      <Suspense fallback={<PageSkeleton />}>
        <AccountPage />
      </Suspense>
    );
  else if (route.kind === "convert")
    page = (
      <Suspense fallback={<PageSkeleton />}>
        <ConvertPage />
      </Suspense>
    );
  else page = <MissingPage path={route.path} />;

  return (
    // React Aria links (menus, link buttons) go through the same router as plain links.
    <RouterProvider navigate={(href) => navigate(href)}>
    <div className="flex min-h-dvh flex-col bg-canvas text-fg">
      <SkipLink href="#main" />
      <SiteHeader route={route} />
      {/* One app-wide toast region; anything can call toast.success(…). */}
      <Toaster />
      {isDocsRoute(route) ? (
        // The docs shell: the contents tree pinned on the left, the page beside it.
        <div className="flex w-full flex-1 items-start">
          <DocsSidebar route={route} />
          <div className="flex min-w-0 flex-1 flex-col self-stretch">
            <main id="main" tabIndex={-1} className="flex-1">
              {page}
            </main>
            <SiteFooter compact />
          </div>
        </div>
      ) : route.kind === "icons" ? (
        // The icon library is an app: its columns fill the window under the header and scroll on their own.
        // The footer sits below it, one scroll down, like on every other page.
        <>
          <main id="main" tabIndex={-1} className="flex min-h-0 flex-1 flex-col">
            {page}
          </main>
          <SiteFooter compact />
        </>
      ) : (
        <>
          <main id="main" tabIndex={-1} className="flex-1">
            {page}
          </main>
          <SiteFooter />
        </>
      )}
    </div>
    </RouterProvider>
  );
}
