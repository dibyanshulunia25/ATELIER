"use client";

import React, { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { FloatingSwitcher } from "@/components/shell/FloatingSwitcher";
import { KinetixTab } from "@/components/tabs/tab1/KinetixTab";
import { VesperaTab } from "@/components/tabs/tab2/VesperaTab";
import { VerdantTab } from "@/components/tabs/tab3/VerdantTab";
import { ChronoTab } from "@/components/tabs/tab4/ChronoTab";
import { SolsticeTab } from "@/components/tabs/tab5/SolsticeTab";
import { IglooSpatialTab } from "@/components/tabs/IglooSpatialTab";
import { parseTabId, type TabId } from "@/lib/tabs";

export function AtelierShowcase() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabId>(() =>
    parseTabId(searchParams.get("tab"))
  );

  useEffect(() => {
    const parsed = parseTabId(searchParams.get("tab"));
    setActiveTab(parsed);
  }, [searchParams]);

  useEffect(() => {
    const themeValue = `tab-${activeTab}`;
    document.documentElement.setAttribute("data-theme", themeValue);
  }, [activeTab]);

  const handleSelectTab = (nextTab: TabId) => {
    if (nextTab === activeTab) return;
    setActiveTab(nextTab);
    router.replace(`?tab=${nextTab}`, { scroll: false });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div data-theme={`tab-${activeTab}`} className="relative min-h-screen">
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          id={`studio-panel-${activeTab}`}
          role="tabpanel"
          aria-labelledby={`studio-tab-${activeTab}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22, ease: "easeOut" }}
        >
          {activeTab === 1 && <KinetixTab />}
          {activeTab === 2 && <VesperaTab />}
          {activeTab === 3 && <VerdantTab />}
          {activeTab === 4 && <ChronoTab />}
          {activeTab === 5 && <SolsticeTab />}
          {activeTab === 6 && <IglooSpatialTab />}
        </motion.div>
      </AnimatePresence>

      <FloatingSwitcher activeTab={activeTab} onSelectTab={handleSelectTab} />
    </div>
  );
}
