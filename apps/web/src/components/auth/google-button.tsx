import { Button } from "../ui/button";

interface GoogleButtonProps {
  onClick: () => void;
  disabled?: boolean;
  loading?: boolean;
}

export function GoogleButton({
  onClick,
  disabled,
  loading,
}: GoogleButtonProps) {
  return (
    <Button
      type="button"
      variant="outline"
      className="w-full bg-[#111113] min-h-10! py-2!"
      onClick={onClick}
      disabled={disabled}
      loading={loading}
      icon={
        <svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5.2h6.6c3.9-3.6 6.1-8.9 6.1-15.1Z"
          />
          <path
            fill="#34A853"
            d="M24 44c5.5 0 10.2-1.8 13.5-4.4l-6.6-5.2c-1.8 1.2-4.2 2-6.9 2-5.3 0-9.8-3.6-11.4-8.4H5.8v5.3A20 20 0 0 0 24 44Z"
          />
          <path
            fill="#FBBC05"
            d="M12.6 28a12 12 0 0 1 0-8v-5.3H5.8a20 20 0 0 0 0 18.6l6.8-5.3Z"
          />
          <path
            fill="#EA4335"
            d="M24 11.6c3 0 5.7 1 7.8 3l5.8-5.8A19.3 19.3 0 0 0 24 4 20 20 0 0 0 5.8 14.7l6.8 5.3c1.6-4.8 6.1-8.4 11.4-8.4Z"
          />
        </svg>
      }
    >
      Continuar com Google
    </Button>
  );
}