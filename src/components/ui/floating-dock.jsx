import { cn } from "@/lib/utils";
import { IconLayoutNavbarCollapse, IconHome2, IconUserPlus, IconUsers } from "@tabler/icons-react";
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { useRef, useState } from "react";
import { NavLink } from "react-router-dom";

export const FloatingDock = ({
  items,
  desktopClassName,
  mobileClassName
}) => {
  return (
    <>
      <FloatingDockDesktop items={items} className={desktopClassName} />
      <FloatingDockMobile items={items} className={mobileClassName} />
    </>
  );
};

const FloatingDockDesktop = ({ items, className }) => {
  const mouseX = useMotionValue(Infinity);

  const renderItem = (item) => (
    <NavLink
      to={item.to}
      key={item.label}
      className="relative flex flex-col items-center justify-center rounded-full p-2.5 text-foreground transition-colors hover:text-foreground/80"
    >
      <item.icon className="h-5 w-5 shrink-0" />
      <span className="sr-only">{item.label}</span>
      <Dot mouseX={mouseX} />
    </NavLink>
  );

  return (
    <motion.div
      onMouseMove={(e) => mouseX.set(e.pageX)}
      onMouseLeave={() => mouseX.set(Infinity)}
      className={cn(
        "pointer-events-none fixed inset-x-0 bottom-0 z-50 mx-auto hidden h-16 w-full max-w-lg p-2 md:block",
        className
      )}
    >
      <div className="relative flex h-full items-end justify-center gap-2">
        <div className="absolute inset-0 rounded-full bg-background/80 shadow-2xl backdrop-blur-md" />
        <motion.div
          className="pointer-events-auto relative flex h-full w-full justify-around rounded-full border bg-background/80 px-4 py-2 shadow-2xl backdrop-blur-md"
        >
          {items.map(renderItem)}
        </motion.div>
      </div>
    </motion.div>
  );
};

const FloatingDockMobile = ({ items, className }) => {
  const [isOpen, setIsOpen] = useState(false);
  const toggleOpen = () => setIsOpen(!isOpen);

  const renderItem = (item) => (
    <NavLink
      to={item.to}
      key={item.label}
      className="flex items-center gap-2 rounded-full p-2 text-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
      onClick={() => setIsOpen(false)}
    >
      <item.icon className="h-5 w-5 shrink-0" />
      <span>{item.label}</span>
    </NavLink>
  );

  return (
    <div
      className={cn(
        "pointer-events-none fixed inset-x-0 bottom-0 z-50 mx-auto block w-full p-4 md:hidden",
        className
      )}
    >
      <div className="relative flex h-full items-end justify-center gap-2">
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: 50, scale: 0.8 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 50, scale: 0.8 }}
              className="pointer-events-auto absolute -top-60 left-1/2 -translate-x-1/2 rounded-xl border bg-background/80 p-2 shadow-2xl backdrop-blur-md z-20"
            >
              <div className="flex flex-col gap-1">
                {items.map(renderItem)}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <motion.button
          onClick={toggleOpen}
          className="pointer-events-auto relative z-10 flex h-12 w-12 items-center justify-center rounded-full border bg-background/80 shadow-2xl backdrop-blur-md"
          whileTap={{ scale: 0.9 }}
        >
          <IconLayoutNavbarCollapse className="h-5 w-5 text-foreground" />
        </motion.button>
      </div>
    </div>
  );
};

const Dot = ({ mouseX }) => {
  const ref = useRef(null);

  const distance = useTransform(mouseX, (val) => {
    const bounds = ref.current?.getBoundingClientRect() ?? { x: 0, width: 0 };
    return val - bounds.x - bounds.width / 2;
  });

  const widthSync = useTransform(distance, [-100, 0, 100], [40, 60, 40]);
  const width = useSpring(widthSync, {
    mass: 1,
    stiffness: 150,
    damping: 12,
  });

  return (
    <motion.div
      ref={ref}
      className="absolute bottom-1 left-0 right-0 h-1.5 rounded-full bg-foreground"
      style={{ width, x: useTransform(width, (w) => -w / 2) }}
    />
  );
};
