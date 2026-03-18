import { HomeIcon, FileText } from "lucide-react";
import Index from "./pages/Index.jsx";
import PMAssistant from "./pages/PMAssistant.jsx";

/**
 * Central place for defining the navigation items. Used for navigation components and routing.
 */
export const navItems = [
  {
    title: "Home",
    to: "/",
    icon: <HomeIcon className="h-4 w-4" />,
    page: <Index />,
  },
  {
    title: "PM Assistant",
    to: "/pm-assistant",
    icon: <FileText className="h-4 w-4" />,
    page: <PMAssistant />,
  },
];
