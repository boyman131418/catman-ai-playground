import { ReactNode } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function SortableAdminItem({ id, title, disabled, children }: {
  id: string; title: string; disabled: boolean; children: ReactNode;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id, disabled });
  return (
    <div ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`relative flex items-center justify-between p-3 bg-background/50 rounded border ${isDragging ? "z-10 border-primary shadow-lg opacity-80" : "border-border/30"}`}>
      <Button {...attributes} {...listeners} disabled={disabled} variant="ghost" size="sm"
        aria-label={`拖拉排序：${title}`} title="拖拉調位；亦可按空白鍵，再用方向鍵調位"
        className="mr-2 h-9 w-8 shrink-0 touch-none cursor-grab active:cursor-grabbing text-muted-foreground">
        <GripVertical className="h-4 w-4" />
      </Button>
      {children}
    </div>
  );
}