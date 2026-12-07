export function Header() {
  return (
    <header className="flex items-center justify-between bg-brand px-6 py-4 text-white shadow-md">
      <span className="font-display text-2xl font-bold tracking-tight">Fernwood</span>
      <nav className="flex gap-5 text-sm">
        <a className="text-cream hover:text-white" href="/shop">
          Shop
        </a>
        <a className="text-cream hover:text-white" href="/subscriptions">
          Subscriptions
        </a>
        <a
          className="rounded-pill bg-[#F6F1E7] px-4 py-2 font-semibold text-[#2f5d50] transition-colors duration-200 hover:bg-white"
          href="/account"
        >
          Account
        </a>
      </nav>
    </header>
  );
}
