import Link from "next/link";
import { CharacterListActions } from "@/components/editor/CharacterListActions";
import { Portrait } from "@/components/home/Portrait";
import { ColorDot } from "@/components/ui/ColorDot";
import { PageHeader } from "@/components/ui/PageHeader";
import { listCharacters } from "@/lib/data/queries";

export default async function CharactersPage() {
  const characters = await listCharacters();
  return (
    <>
      <PageHeader title="Characters" description="Create characters, edit their profiles and set up their ascensions." />
      <CharacterListActions />
      {characters.length === 0 ? (
        <div className="card mt-8 px-6 py-12 text-center sm:mt-10">
          <p className="font-medium">No characters yet</p>
          <p className="mx-auto mt-1 max-w-md text-sm text-muted">
            Type a name above to create your first character, or import a PNG / JSON character card.
          </p>
        </div>
      ) : (
        <ul className="mt-8 grid gap-3 sm:mt-10 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
          {characters.map((c) => (
            <li key={c.id}>
              <Link href={`/characters/${c.id}`} className="card flex items-center gap-4 p-4 transition-colors">
                <Portrait character={c} className="size-16 shrink-0 rounded-lg" />
                <div className="min-w-0">
                  <p className="flex min-w-0 items-center gap-2 font-name text-lg">
                    <ColorDot color={c.color} />
                    <span className="truncate">{c.name}</span>
                  </p>
                  <p className="mt-1 text-sm text-muted">
                    {c.expressions.length} {c.expressions.length === 1 ? "expression" : "expressions"} · {c.spriteSets.length}{" "}
                    {c.spriteSets.length === 1 ? "ascension" : "ascensions"}
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
