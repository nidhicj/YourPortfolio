import s from './slot.module.css';

/** Marks a place where the content is still to be written. */
export function Slot({ what, tall, className }: { what: string; tall?: boolean; className?: string }) {
  return <div className={`${s.slot} ${className ?? ''}`} data-tall={tall || undefined} data-slot>Empty slot: {what}</div>;
}
