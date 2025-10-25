export default function Contact() {
  return (
    <main className="max-w-3xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold">Contact</h1>
      <form className="mt-6 space-y-4">
        <input className="w-full border border-beige rounded-lg px-3 py-2" placeholder="Nom" />
        <input className="w-full border border-beige rounded-lg px-3 py-2" placeholder="Email" type="email" />
        <textarea className="w-full border border-beige rounded-lg px-3 py-2" rows={5} placeholder="Message" />
        <button className="rounded-full bg-rose-600 px-5 py-2 text-white hover:bg-rose-dark" type="submit">Envoyer</button>
      </form>
    </main>
  );
}
