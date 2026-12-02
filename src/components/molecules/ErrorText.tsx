export const ErrorText = ({ message }: { message: string | null }) =>
  message ? (
    <p role="alert" className="text-sm font-medium text-stop">
      {message}
    </p>
  ) : null;
