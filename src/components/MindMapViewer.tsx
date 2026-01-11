import { forwardRef } from "react";
import { motion } from "framer-motion";

interface MindMapNode {
  id: string;
  label: string;
  children?: MindMapNode[];
}

interface MindMapData {
  central: string;
  branches: MindMapNode[];
}

interface MindMapViewerProps {
  data: MindMapData;
}

const branchColors = [
  "from-primary to-primary/70",
  "from-accent-foreground to-accent-foreground/70",
  "from-destructive to-destructive/70",
  "from-secondary-foreground to-secondary-foreground/70",
  "from-muted-foreground to-muted-foreground/70",
  "from-primary/80 to-accent-foreground/80",
];

const MindMapViewer = forwardRef<HTMLDivElement, MindMapViewerProps>(
  ({ data }, ref) => {
    return (
      <div ref={ref} className="w-full overflow-x-auto pb-8 bg-background">
        <div className="min-w-[800px] flex flex-col items-center gap-8 py-8">
          {/* Central Node */}
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 20 }}
            className="relative"
          >
            <div className="px-8 py-4 rounded-2xl gradient-primary shadow-glow">
              <h2 className="font-display text-xl md:text-2xl font-bold text-primary-foreground text-center">
                {data.central}
              </h2>
            </div>
          </motion.div>

          {/* Branches Container */}
          <div className="flex flex-wrap justify-center gap-6 max-w-6xl">
            {data.branches.map((branch, branchIndex) => (
              <motion.div
                key={branch.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + branchIndex * 0.1 }}
                className="flex flex-col items-center"
              >
                {/* Connection Line */}
                <div className="w-0.5 h-6 bg-gradient-to-b from-primary/50 to-transparent" />

                {/* Branch Node */}
                <div
                  className={`px-5 py-3 rounded-xl bg-gradient-to-br ${branchColors[branchIndex % branchColors.length]} shadow-soft`}
                >
                  <span className="font-display text-sm md:text-base font-semibold text-primary-foreground">
                    {branch.label}
                  </span>
                </div>

                {/* Children */}
                {branch.children && branch.children.length > 0 && (
                  <div className="flex flex-col items-center mt-2">
                    <div className="w-0.5 h-4 bg-border" />
                    <div className="flex flex-wrap justify-center gap-2 max-w-xs">
                      {branch.children.map((child, childIndex) => (
                        <motion.div
                          key={child.id}
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{
                            delay: 0.4 + branchIndex * 0.1 + childIndex * 0.05,
                          }}
                          className="px-3 py-1.5 rounded-lg bg-card border border-border shadow-sm"
                        >
                          <span className="text-xs md:text-sm text-foreground">
                            {child.label}
                          </span>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    );
  }
);

MindMapViewer.displayName = "MindMapViewer";

export default MindMapViewer;
