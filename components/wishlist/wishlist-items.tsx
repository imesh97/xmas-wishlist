"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { WishlistItemFormDialog } from "@/components/wishlist/wishlist-item-form";
import { toast } from "sonner";
import { formatDate } from "@/lib/utils";
import { ExternalLink, Pencil, Plus, GripVertical, Copy } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import type { WishlistItem, Wishlist } from "@/types";

type Props = {
  wishlist: Wishlist;
  items: WishlistItem[];
  isOwner: boolean;
};

function orderSignature(list: Pick<WishlistItem, "id">[]) {
  return list.map((it) => it.id).join(",");
}

export function WishlistItems({ wishlist, items, isOwner }: Props) {
  const router = useRouter();
  const [formOpen, setFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<WishlistItem | null>(null);
  const [dragId, setDragId] = useState<string | null>(null);
  const [overId, setOverId] = useState<string | null>(null);
  const [optimisticOrder, setOptimisticOrder] = useState<string[] | null>(null);
  const [isReordering, setIsReordering] = useState(false);
  const reduceMotion = useReducedMotion();

  const serverSorted = useMemo(
    () => [...items].sort((a, b) => a.sort_order - b.sort_order),
    [items],
  );

  const serverSignature = useMemo(
    () => orderSignature(serverSorted),
    [serverSorted],
  );

  // Drop optimistic override automatically once server props reflect the new order
  const activeOptimisticOrder = useMemo(() => {
    if (!optimisticOrder || optimisticOrder.length !== items.length) {
      return null;
    }
    if (optimisticOrder.join(",") === serverSignature) {
      return null;
    }
    return optimisticOrder;
  }, [optimisticOrder, items.length, serverSignature]);

  const sorted = useMemo(() => {
    if (!activeOptimisticOrder) return serverSorted;
    const byId = new Map(items.map((it) => [it.id, it]));
    const reordered = activeOptimisticOrder
      .map((id) => byId.get(id))
      .filter((it): it is WishlistItem => Boolean(it));
    return reordered.length === items.length ? reordered : serverSorted;
  }, [activeOptimisticOrder, items, serverSorted]);

  function resetDragState() {
    setDragId(null);
    setOverId(null);
  }

  async function persistOrder(
    nextList: WishlistItem[],
    previousOrder: string[],
  ) {
    setIsReordering(true);
    const supabase = createClient();
    const updates = nextList.map((it, index) => ({
      id: it.id,
      sort_order: index + 1,
    }));

    try {
      const { error } = await supabase.rpc("reorder_wishlist_items", {
        p_items: updates,
      });

      if (error) {
        for (const u of updates) {
          const { error: e } = await supabase
            .from("wishlist_items")
            .update({ sort_order: u.sort_order })
            .eq("id", u.id);
          if (e) throw e;
        }
      }

      router.refresh();
    } catch {
      setOptimisticOrder(previousOrder);
      toast.error("could not save the new order");
    } finally {
      setIsReordering(false);
    }
  }

  async function handleDrop(targetId: string) {
    const sourceId = dragId;
    resetDragState();

    if (!sourceId || sourceId === targetId || isReordering) return;

    const from = sorted.findIndex((it) => it.id === sourceId);
    const to = sorted.findIndex((it) => it.id === targetId);
    if (from === -1 || to === -1) return;

    const previousOrder = sorted.map((it) => it.id);
    const nextList = [...sorted];
    const [moved] = nextList.splice(from, 1);
    nextList.splice(to, 0, moved);

    setOptimisticOrder(nextList.map((it) => it.id));
    await persistOrder(nextList, previousOrder);
  }

  return (
    <div className="space-y-6">
      {isOwner && (
        <Button
          onClick={() => {
            setEditingItem(null);
            setFormOpen(true);
          }}
          className="w-full sm:w-auto bg-berry hover:bg-berry-dark text-snow"
        >
          <Plus className="mr-2 h-4 w-4" />
          Add a wish
        </Button>
      )}

      {sorted.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gold/30 bg-forest/75 p-10 text-center text-cream">
          <p className="font-display text-xl text-snow mb-1">
            no wishes here yet.
          </p>
          <p className="text-sm text-cream/70">
            {isOwner
              ? "add your first wish and start the magic."
              : "this list is still a mystery..."}
          </p>
        </div>
      ) : (
        sorted.map((item, i) => {
          const isDragging = dragId === item.id;
          const isOver = overId === item.id && dragId !== item.id;

          return (
            <motion.div
              key={item.id}
              layout={reduceMotion ? false : "position"}
              initial={reduceMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(i * 0.04, 0.3), duration: 0.3 }}
              draggable={isOwner && !isReordering}
              onDragStart={(e) => {
                const dt = (e as unknown as React.DragEvent).dataTransfer;
                if (dt) {
                  dt.effectAllowed = "move";
                  dt.setData("text/plain", item.id);
                }
                setDragId(item.id);
              }}
              onDragEnter={(e) => {
                if (!isOwner || !dragId || dragId === item.id) return;
                e.preventDefault();
                setOverId(item.id);
              }}
              onDragOver={(e) => {
                if (!isOwner) return;
                e.preventDefault();
                if (overId !== item.id && dragId !== item.id) {
                  setOverId(item.id);
                }
              }}
              onDrop={(e) => {
                e.preventDefault();
                void handleDrop(item.id);
              }}
              onDragEnd={resetDragState}
              className={`group relative rounded-xl bg-forest/75 border p-4 sm:p-5 shadow-card text-cream transition-all hover:shadow-card-hover ${
                isOwner ? "cursor-grab active:cursor-grabbing" : ""
              } ${
                isOver
                  ? "border-gold ring-2 ring-gold/40 -translate-y-0.5"
                  : "border-gold/25 hover:border-gold/45"
              } ${isDragging ? "opacity-45 scale-[0.99]" : ""} ${
                isReordering ? "pointer-events-none opacity-80" : ""
              }`}
            >
              <div className="flex items-start gap-3">
                {isOwner && (
                  <span
                    aria-hidden
                    className="mt-1 text-cream/40 group-hover:text-gold transition-colors"
                  >
                    <GripVertical className="h-4 w-4" />
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-medium text-snow leading-snug break-words">
                      {item.name}
                    </h3>
                    <span className="text-[11px] text-cream/55 whitespace-nowrap shrink-0">
                      {formatDate(item.created_at)}
                    </span>
                  </div>

                  {item.tags.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {item.tags.map((tag) => (
                        <Badge
                          key={tag}
                          variant="secondary"
                          className="px-1 bg-gold/15 text-gold-light border border-gold/30 hover:bg-gold/25 font-normal"
                        >
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  )}

                  {isOwner && item.note && (
                    <p className="mt-3 text-xs text-cream/85 italic break-words">
                      {item.note}
                    </p>
                  )}

                  <div
                    className="mt-3 flex flex-wrap items-center gap-3 cursor-default"
                    draggable={false}
                    onDragStart={(e) => e.stopPropagation()}
                  >
                    {item.product_url && (
                      <>
                        <a
                          href={item.product_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          draggable={false}
                          className="inline-flex items-center gap-1.5 text-xs text-gold-light hover:text-snow font-medium transition-colors"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          Open link
                        </a>
                        <button
                          type="button"
                          draggable={false}
                          onClick={async (e) => {
                            e.stopPropagation();
                            await navigator.clipboard.writeText(
                              item.product_url!,
                            );
                            toast.success("Link copied!");
                          }}
                          className="inline-flex items-center gap-1.5 text-xs text-cream/65 hover:text-snow transition-colors"
                        >
                          <Copy className="h-3.5 w-3.5" />
                          Copy link
                        </button>
                      </>
                    )}
                    {isOwner && (
                      <button
                        type="button"
                        draggable={false}
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingItem(item);
                          setFormOpen(true);
                        }}
                        className="inline-flex items-center gap-1.5 text-xs text-cream/65 hover:text-snow ml-auto transition-colors"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })
      )}

      <WishlistItemFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        wishlistId={wishlist.id}
        item={editingItem}
        onSaved={() => router.refresh()}
      />
    </div>
  );
}
