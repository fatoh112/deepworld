import { useMemo, useState } from "react";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";
import { categoryLabel, type Project } from "../data/projects";

function Item({ project, rank }: { project: Project; rank: number }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: project.id });
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`flex items-center gap-3 rounded-md border bg-white px-3 py-3 ${
        isDragging ? "relative z-10 border-brand-teal shadow-md" : "border-slate-200"
      }`}
    >
      <button
        type="button"
        aria-label={`إعادة ترتيب ${project.title}`}
        className="cursor-grab touch-none rounded p-1 text-slate-400 hover:text-brand-navy focus-visible:outline-2 focus-visible:outline-brand-teal active:cursor-grabbing"
        {...attributes}
        {...listeners}
      >
        <GripVertical className="h-5 w-5" aria-hidden />
      </button>
      <span className="w-6 text-center text-base font-bold tabular-nums text-brand-teal">{rank}</span>
      <span className="flex-1 text-base font-semibold text-brand-navy">{project.title}</span>
      <span className="text-sm text-slate-500">{categoryLabel(project.category)}</span>
    </li>
  );
}

/** Drag (or use the keyboard) to rank projects. The order lives in this page's state only. */
export function PriorityList({ projects }: { projects: Project[] }) {
  const [order, setOrder] = useState<number[]>([]);

  const items = useMemo(() => {
    const byId = new Map(projects.map((p) => [p.id, p]));
    const known = order.filter((id) => byId.has(id));
    const rest = projects.filter((p) => !known.includes(p.id)).map((p) => p.id);
    return [...known, ...rest].map((id) => byId.get(id)!);
  }, [projects, order]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    const ids = items.map((p) => p.id);
    setOrder(arrayMove(ids, ids.indexOf(Number(active.id)), ids.indexOf(Number(over.id))));
  };

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
      <SortableContext items={items.map((p) => p.id)} strategy={verticalListSortingStrategy}>
        <ol className="space-y-2">
          {items.map((p, i) => (
            <Item key={p.id} project={p} rank={i + 1} />
          ))}
        </ol>
      </SortableContext>
    </DndContext>
  );
}
