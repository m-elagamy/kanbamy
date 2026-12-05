import { toast } from "sonner";

const DEFAULT_ERROR_DESCRIPTION =
  "An error occurred while processing your request. Please try again.";

const handleOnError = (error: unknown, message: string | React.ReactNode) => {
  console.error("Error:", error);
  const description =
    typeof error === "string" && error.trim().length > 0
      ? error
      : DEFAULT_ERROR_DESCRIPTION;

  toast.error(message, {
    description,
    duration: 5000,
    icon: "🚨",
  });
};

export default handleOnError;
