import AbiMascot from "./AbiMascot";

export default function ErrorPage({ code, title, message, children }) {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 py-10 text-center">
      <AbiMascot className="h-28 w-28" />
      <p className="mt-4 text-5xl font-extrabold text-abi-red">{code}</p>
      <h1 className="mt-2 text-2xl font-extrabold text-stone-900">{title}</h1>
      <p className="mt-2 max-w-md text-sm text-stone-600">{message}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">{children}</div>
    </div>
  );
}