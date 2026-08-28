import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from './AuthContext';

export interface Team {
  id: string;
  name: string;
  coachName: string;
  coachEmail: string;
  season: string;
  ageGroup: string;
  colorHex: string;
}

export interface Player {
  id: string;
  name: string;
  teamId: string;
  jerseyNumber: string;
  position: string;
  parentIds: string[];
}

export interface GameEvent {
  id: string;
  teamId: string;
  type: 'practice' | 'game' | 'tournament' | 'meeting';
  title: string;
  date: string;
  time: string;
  location: string;
  address: string;
  arrivalNote: string;
}

export interface Announcement {
  id: string;
  teamId: string;
  content: string;
  authorName: string;
  createdAt: string;
}

export interface RSVP {
  eventId: string;
  playerId: string;
  userId: string;
  status: 'attending' | 'not_attending' | 'undecided';
}

interface AppContextValue {
  teams: Team[];
  players: Player[];
  events: GameEvent[];
  announcements: Announcement[];
  rsvps: RSVP[];
  selectedPlayerId: string | null;
  setSelectedPlayerId: (id: string) => void;
  myPlayers: Player[];
  selectedPlayer: Player | null;
  selectedTeam: Team | null;
  teamEvents: GameEvent[];
  teamAnnouncements: Announcement[];
  teamPlayers: Player[];
  allEvents: GameEvent[];
  allAnnouncements: Announcement[];
  getRsvp: (eventId: string, playerId: string) => RSVP['status'];
  toggleRsvp: (eventId: string, playerId: string, status: RSVP['status']) => Promise<void>;
  addEvent: (event: Omit<GameEvent, 'id'>) => Promise<void>;
  updateEvent: (id: string, updates: Partial<Omit<GameEvent, 'id' | 'teamId'>>) => Promise<void>;
  deleteEvent: (id: string) => Promise<void>;
  addPlayer: (player: Omit<Player, 'id' | 'parentIds'>) => Promise<void>;
  updatePlayer: (id: string, updates: Partial<Omit<Player, 'id' | 'parentIds'>>) => Promise<void>;
  addAnnouncement: (ann: Omit<Announcement, 'id' | 'createdAt'>) => Promise<void>;
  updateAnnouncement: (id: string, content: string) => Promise<void>;
  deleteAnnouncement: (id: string) => Promise<void>;
  loading: boolean;
  networkError: string | null;
  refetch: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

const SELECTED_PLAYER_KEY = 'eco_selected_player';

function getApiBaseUrl(): string {
  const domain = process.env.EXPO_PUBLIC_DOMAIN;
  if (domain) return `https://${domain}`;
  return '';
}

async function apiFetch<T>(path: string, token: string | null, options?: RequestInit): Promise<T> {
  const base = getApiBaseUrl();
  const res = await fetch(`${base}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options?.headers ?? {}),
    },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Request failed' })) as { error?: string };
    throw new Error(err.error ?? `Request failed: ${res.status}`);
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const { user, token } = useAuth();
  const [teams, setTeams] = useState<Team[]>([]);
  const [players, setPlayers] = useState<Player[]>([]);
  const [events, setEvents] = useState<GameEvent[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [rsvps, setRsvps] = useState<RSVP[]>([]);
  const [selectedPlayerId, setSelectedPlayerIdState] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [networkError, setNetworkError] = useState<string | null>(null);

  const fetchAll = useCallback(async () => {
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const [teamsData, playersData, eventsData, annsData] = await Promise.all([
        apiFetch<Team[]>('/api/teams', token),
        apiFetch<Player[]>('/api/players', token),
        apiFetch<GameEvent[]>('/api/events', token),
        apiFetch<Announcement[]>('/api/announcements', token),
      ]);
      setTeams(teamsData);
      setPlayers(playersData);
      setEvents(eventsData);
      setAnnouncements(annsData);
      setNetworkError(null);

      // Fetch RSVPs for current user's players
      if (user && user.playerIds.length > 0) {
        const rsvpResults = await Promise.all(
          user.playerIds.map(pid =>
            apiFetch<RSVP[]>(`/api/rsvps?playerId=${pid}`, token),
          ),
        );
        setRsvps(rsvpResults.flat());
      }
    } catch (err) {
      console.error('Failed to fetch app data:', err);
      const message =
        err instanceof TypeError && err.message.toLowerCase().includes('network')
          ? "Can't connect — check your internet connection"
          : "Can't reach the server — try again in a moment";
      setNetworkError(message);
    } finally {
      setLoading(false);
    }
  }, [token, user]);

  // Fetch data when token/user changes
  useEffect(() => {
    if (token) {
      setLoading(true);
      fetchAll();
    } else {
      setLoading(false);
      setTeams([]);
      setPlayers([]);
      setEvents([]);
      setAnnouncements([]);
      setRsvps([]);
      setNetworkError(null);
    }
  }, [token]);

  // Restore selected player from storage
  useEffect(() => {
    AsyncStorage.getItem(SELECTED_PLAYER_KEY).then(saved => {
      if (saved) setSelectedPlayerIdState(saved);
    });
  }, []);

  // Auto-select first player for parent
  useEffect(() => {
    if (user && players.length > 0 && !selectedPlayerId) {
      const myFirst = players.find(p => user.playerIds.includes(p.id));
      if (myFirst) setSelectedPlayerIdState(myFirst.id);
    }
  }, [user, players, selectedPlayerId]);

  function setSelectedPlayerId(id: string) {
    setSelectedPlayerIdState(id);
    AsyncStorage.setItem(SELECTED_PLAYER_KEY, id);
  }

  const myPlayers = user ? players.filter(p => user.playerIds.includes(p.id)) : [];
  const selectedPlayer = selectedPlayerId
    ? (players.find(p => p.id === selectedPlayerId) ?? null)
    : (myPlayers[0] ?? null);
  const selectedTeam = selectedPlayer
    ? (teams.find(t => t.id === selectedPlayer.teamId) ?? null)
    : null;

  const teamEvents = selectedTeam
    ? events.filter(e => e.teamId === selectedTeam.id).sort((a, b) => a.date.localeCompare(b.date))
    : [];

  const teamAnnouncements = selectedTeam
    ? announcements
        .filter(a => a.teamId === selectedTeam.id)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    : [];

  const teamPlayers = selectedTeam ? players.filter(p => p.teamId === selectedTeam.id) : [];

  const allEvents = [...events].sort((a, b) => a.date.localeCompare(b.date));
  const allAnnouncements = [...announcements].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt),
  );

  function getRsvp(eventId: string, playerId: string): RSVP['status'] {
    return (
      rsvps.find(r => r.eventId === eventId && r.playerId === playerId)?.status ?? 'undecided'
    );
  }

  async function toggleRsvp(eventId: string, playerId: string, status: RSVP['status']) {
    if (!token) return;
    try {
      const updated = await apiFetch<RSVP>('/api/rsvps', token, {
        method: 'PUT',
        body: JSON.stringify({ eventId, playerId, status }),
      });
      setRsvps(prev => {
        const filtered = prev.filter(
          r => !(r.eventId === eventId && r.playerId === playerId),
        );
        return [...filtered, updated];
      });
    } catch (err) {
      console.error('Failed to update RSVP:', err);
    }
  }

  async function addEvent(event: Omit<GameEvent, 'id'>) {
    if (!token) return;
    const newEvent = await apiFetch<GameEvent>('/api/events', token, {
      method: 'POST',
      body: JSON.stringify(event),
    });
    setEvents(prev => [...prev, newEvent].sort((a, b) => a.date.localeCompare(b.date)));
  }

  async function updateEvent(id: string, updates: Partial<Omit<GameEvent, 'id' | 'teamId'>>) {
    if (!token) return;
    const updated = await apiFetch<GameEvent>(`/api/events/${id}`, token, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
    setEvents(prev =>
      prev.map(e => (e.id === id ? updated : e)).sort((a, b) => a.date.localeCompare(b.date)),
    );
  }

  async function deleteEvent(id: string) {
    if (!token) return;
    await apiFetch<void>(`/api/events/${id}`, token, { method: 'DELETE' });
    setEvents(prev => prev.filter(e => e.id !== id));
  }

  async function addPlayer(player: Omit<Player, 'id' | 'parentIds'>) {
    if (!token) return;
    const newPlayer = await apiFetch<Player>('/api/players', token, {
      method: 'POST',
      body: JSON.stringify(player),
    });
    setPlayers(prev => [...prev, newPlayer]);
  }

  async function updatePlayer(id: string, updates: Partial<Omit<Player, 'id' | 'parentIds'>>) {
    if (!token) return;
    const updated = await apiFetch<Player>(`/api/players/${id}`, token, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
    setPlayers(prev => prev.map(p => (p.id === id ? updated : p)));
  }

  async function addAnnouncement(ann: Omit<Announcement, 'id' | 'createdAt'>) {
    if (!token) return;
    const newAnn = await apiFetch<Announcement>('/api/announcements', token, {
      method: 'POST',
      body: JSON.stringify(ann),
    });
    setAnnouncements(prev => [newAnn, ...prev]);
  }

  async function updateAnnouncement(id: string, content: string) {
    if (!token) return;
    const updated = await apiFetch<Announcement>(`/api/announcements/${id}`, token, {
      method: 'PATCH',
      body: JSON.stringify({ content }),
    });
    setAnnouncements(prev => prev.map(a => (a.id === id ? updated : a)));
  }

  async function deleteAnnouncement(id: string) {
    if (!token) return;
    await apiFetch<void>(`/api/announcements/${id}`, token, { method: 'DELETE' });
    setAnnouncements(prev => prev.filter(a => a.id !== id));
  }

  return (
    <AppContext.Provider
      value={{
        teams,
        players,
        events,
        announcements,
        rsvps,
        selectedPlayerId,
        setSelectedPlayerId,
        myPlayers,
        selectedPlayer,
        selectedTeam,
        teamEvents,
        teamAnnouncements,
        teamPlayers,
        allEvents,
        allAnnouncements,
        getRsvp,
        toggleRsvp,
        addPlayer,
        updatePlayer,
        addEvent,
        updateEvent,
        deleteEvent,
        addAnnouncement,
        updateAnnouncement,
        deleteAnnouncement,
        loading,
        networkError,
        refetch: fetchAll,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
