interface EmptyStateProps {
  icon?: string;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export default function EmptyState({ icon = '📡', title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <span className="mb-4 text-4xl">{icon}</span>
      <h3 className="mb-2 text-lg font-semibold text-nw-text">{title}</h3>
      {description && (
        <p className="mb-4 max-w-sm text-sm text-nw-text-secondary">{description}</p>
      )}
      {action && (
        <button
          onClick={action.onClick}
          className="rounded-lg bg-nw-accent/15 px-4 py-2 text-sm font-medium text-nw-accent transition-colors hover:bg-nw-accent/25"
        >
          {action.label}
        </button>
      )}
    </div>
  );
}
