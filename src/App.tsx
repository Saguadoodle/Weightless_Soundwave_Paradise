import { useMemo, useState } from 'react';
import { ActSection } from './components/ActSection';
import { CreditsFooter } from './components/CreditsFooter';
import { FloatingNowBar } from './components/FloatingNowBar';
import { HeroPoster } from './components/HeroPoster';
import { LyricsDrawer } from './components/LyricsDrawer';
import { TicketGenerator } from './components/TicketGenerator';
import { TopBar } from './components/TopBar';
import { WeightlessBackdrop } from './components/WeightlessBackdrop';
import { WishlistSection } from './components/WishlistSection';
import { getActiveShow } from './data/shows/registry';
import { useParallaxScroll } from './hooks/useParallaxScroll';
import { useThemeMode } from './hooks/useThemeMode';
import type { ActSectionData, SongItem } from './types/programme';

export function App() {
  // Future-ready: can resolve ?show=<slug> or route parameter once Project 2 (Troupe Official Site) launches
  const showSlug = useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('show');
  }, []);

  const show = useMemo(() => getActiveShow(showSlug), [showSlug]);
  const allSongs = useMemo(
    () => show.acts.flatMap((act) => act.songs),
    [show],
  );

  const { mode, toggleMode } = useThemeMode();
  const activeAct = useParallaxScroll(show.acts);

  const [selectedSong, setSelectedSong] = useState<SongItem | null>(null);
  const [ticketSongId, setTicketSongId] = useState<string | null>(null);

  const selectedAct: ActSectionData | null = useMemo(() => {
    if (!selectedSong) return null;
    return (
      show.acts.find((act) =>
        act.songs.some((song) => song.id === selectedSong.id),
      ) ?? null
    );
  }, [selectedSong, show.acts]);

  const handleSendToTicket = (song: SongItem) => {
    setTicketSongId(song.id);
    setSelectedSong(null);
    window.setTimeout(() => {
      document
        .getElementById('ticket-studio')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 120);
  };

  return (
    <div className="app-shell">
      <div className="film-grain" aria-hidden="true" />
      <WeightlessBackdrop mood={activeAct.mood} />

      <TopBar
        show={show}
        activeActLabel={activeAct.label}
        mode={mode}
        onToggleMode={toggleMode}
      />

      <main className="main-stage">
        <HeroPoster
          show={show}
          totalSongs={allSongs.length}
          onStartReading={() => setSelectedSong(allSongs[0] ?? null)}
        />

        {show.acts.map((act, index) => (
          <ActSection
            key={act.id}
            act={act}
            index={index}
            onSelectSong={setSelectedSong}
          />
        ))}

        <TicketGenerator
          show={show}
          allSongs={allSongs}
          preselectedSongId={ticketSongId}
        />

        <WishlistSection showSlug={show.slug} />

        <CreditsFooter show={show} />
      </main>

      <FloatingNowBar
        acts={show.acts}
        activeSectionId={activeAct.sectionId}
        onSelectSong={setSelectedSong}
      />

      <LyricsDrawer
        song={selectedSong}
        act={selectedAct}
        allSongs={allSongs}
        onClose={() => setSelectedSong(null)}
        onSelectSong={setSelectedSong}
        onSendToTicket={handleSendToTicket}
      />
    </div>
  );
}

export default App;
