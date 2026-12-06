import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  Calendar,
  CheckCircle2,
  Compass,
  FolderOpen,
  MapPin,
  Plus,
  Printer,
  Route,
  Save,
  Search,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useDistrictArchive } from '../hooks/useDistrictArchive';
import { resolveHeritageImage } from '../data/imageAssets';
import { HeritageImage } from '../components/HeritageImage';
import { haversineKm, TripRouteMap } from '../components/trip/TripRouteMap';

interface CatalogDestination {
  id: string;
  name: string;
  districtId: string;
  districtName: string;
  categoryLabel: string;
  description: string;
  imageUrl: string;
  lat: number | null;
  lng: number | null;
}

interface TripStopDraft {
  id: string;
  dayNumber: number;
  sortOrder: number;
  destinationId: string;
  destinationName: string;
  districtId: string;
  districtName: string;
  categoryLabel: string;
  lat: number | null;
  lng: number | null;
  imageUrl: string;
  notes: string;
  userTimeEstimate: string;
}

interface SavedTrip {
  id: string;
  name: string;
  startLocation: string;
  startDate: string;
  totalDays: number;
  notes: string;
  createdAt: string;
  updatedAt: string;
  stops: TripStopDraft[];
}

interface DbMonumentRow {
  id: string;
  district_id: string;
  district_name: string;
  name: string;
  location: string;
  lat: number;
  lng: number;
  image_url: string;
  description: string;
}

export function TripPlannerPage() {
  const { user } = useAuth();
  const { districts, records } = useDistrictArchive();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const initialDistrictParam = searchParams.get('district') || 'all';

  // Catalog Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [districtFilter, setDistrictFilter] = useState(initialDistrictParam);
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [dbMonuments, setDbMonuments] = useState<DbMonumentRow[]>([]);

  // Active Trip Draft State
  const [activeTripId, setActiveTripId] = useState<string | null>(null);
  const [tripName, setTripName] = useState('Karnataka Heritage Trail');
  const [startLocation, setStartLocation] = useState('Bengaluru');
  const [startDate, setStartDate] = useState('');
  const [totalDays, setTotalDays] = useState(3);
  const [tripNotes, setTripNotes] = useState('');
  const [selectedAddDay, setSelectedAddDay] = useState(1);
  const [stops, setStops] = useState<TripStopDraft[]>([]);

  // Saved Trips State
  const [savedTrips, setSavedTrips] = useState<SavedTrip[]>([]);
  const [loadingTrips, setLoadingTrips] = useState(false);
  const [savingTrip, setSavingTrip] = useState(false);
  const [confirmDeleteTripId, setConfirmDeleteTripId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    fetch('/api/heritage/monuments')
      .then((r) => (r.ok ? r.json() : { monuments: [] }))
      .then((data) => setDbMonuments(data.monuments || []))
      .catch(() => undefined);
  }, []);

  const loadSavedTrips = useCallback(async () => {
    if (!user) {
      setSavedTrips([]);
      return;
    }
    setLoadingTrips(true);
    try {
      const res = await fetch('/api/trips');
      if (res.ok) {
        const data = await res.json();
        setSavedTrips(data.trips || []);
      }
    } finally {
      setLoadingTrips(false);
    }
  }, [user]);

  useEffect(() => {
    loadSavedTrips();
  }, [loadSavedTrips]);

  // Build unified catalog of Karnataka destinations (31 flagship monuments + admin monuments + cultural landmarks)
  const destinations = useMemo<CatalogDestination[]>(() => {
    const map = new Map<string, CatalogDestination>();
    const districtByName = new Map(districts.map((d) => [d.name.toLowerCase(), d]));

    for (const d of districts) {
      if (!d.monumentName) continue;
      map.set(`flag-${d.id}`, {
        id: `flag-${d.id}`,
        name: d.monumentName,
        districtId: d.id,
        districtName: d.name,
        categoryLabel: 'Signature Monument',
        description: d.monumentDescription || d.description,
        imageUrl: resolveHeritageImage(d.monumentImageKey),
        lat: d.monumentLat,
        lng: d.monumentLng,
      });
    }

    for (const m of dbMonuments) {
      const existsSameName = Array.from(map.values()).some(
        (item) =>
          item.districtId === m.district_id &&
          item.name.toLowerCase() === m.name.toLowerCase(),
      );
      if (existsSameName) continue;
      map.set(`mon-${m.id}`, {
        id: `mon-${m.id}`,
        name: m.name,
        districtId: m.district_id,
        districtName: m.district_name,
        categoryLabel: 'Heritage Monument',
        description: m.description,
        imageUrl: resolveHeritageImage(m.image_url),
        lat: Number.isFinite(m.lat) ? m.lat : null,
        lng: Number.isFinite(m.lng) ? m.lng : null,
      });
    }

    for (const r of records) {
      const matchedDist = districtByName.get(r.district.toLowerCase());
      const alreadyPresent = Array.from(map.values()).some(
        (item) => item.name.toLowerCase() === r.title.toLowerCase(),
      );
      if (alreadyPresent) continue;
      const catLabel =
        r.categorySlug === 'historical-monuments'
          ? 'Architectural Heritage'
          : r.categorySlug === 'festivals-celebrations' || r.categorySlug === 'customs-traditions'
            ? 'Festival & Tradition'
            : r.categorySlug === 'food-cuisine'
              ? 'Culinary Heritage'
              : r.categorySlug === 'handicrafts-textiles' || r.categorySlug === 'traditional-arts'
                ? 'Arts & Crafts'
                : 'Cultural Experience';
      map.set(`rec-${r.id}`, {
        id: `rec-${r.id}`,
        name: r.title,
        districtId: matchedDist?.id || '',
        districtName: r.district,
        categoryLabel: catLabel,
        description: r.summary,
        imageUrl: resolveHeritageImage(r.imageKey),
        lat: matchedDist?.monumentLat ?? null,
        lng: matchedDist?.monumentLng ?? null,
      });
    }

    return Array.from(map.values());
  }, [districts, dbMonuments, records]);

  const filteredDestinations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return destinations.filter((dest) => {
      if (districtFilter !== 'all' && dest.districtId !== districtFilter) return false;
      if (categoryFilter !== 'all' && dest.categoryLabel !== categoryFilter) return false;
      if (q) {
        const hay = `${dest.name} ${dest.districtName} ${dest.categoryLabel} ${dest.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [destinations, districtFilter, categoryFilter, searchQuery]);

  const orderedStops = useMemo(() => {
    return [...stops].sort((a, b) =>
      a.dayNumber !== b.dayNumber ? a.dayNumber - b.dayNumber : a.sortOrder - b.sortOrder,
    );
  }, [stops]);

  // Compute approximate straight-line legs between consecutive mapped stops
  const routeLegs = useMemo(() => {
    const mapped = orderedStops.filter(
      (s): s is TripStopDraft & { lat: number; lng: number } =>
        typeof s.lat === 'number' && typeof s.lng === 'number',
    );
    const legs: Array<{ from: string; to: string; km: number }> = [];
    for (let i = 0; i < mapped.length - 1; i++) {
      const km = haversineKm(mapped[i].lat, mapped[i].lng, mapped[i + 1].lat, mapped[i + 1].lng);
      legs.push({
        from: mapped[i].destinationName,
        to: mapped[i + 1].destinationName,
        km: Math.round(km),
      });
    }
    return legs;
  }, [orderedStops]);

  const totalStraightLineKm = useMemo(
    () => routeLegs.reduce((sum, leg) => sum + leg.km, 0),
    [routeLegs],
  );

  const handleAddStop = (dest: CatalogDestination) => {
    const targetDay = Math.min(totalDays, Math.max(1, selectedAddDay));
    const dayStops = stops.filter((s) => s.dayNumber === targetDay);
    const newStop: TripStopDraft = {
      id: `draft-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      dayNumber: targetDay,
      sortOrder: dayStops.length,
      destinationId: dest.id,
      destinationName: dest.name,
      districtId: dest.districtId,
      districtName: dest.districtName,
      categoryLabel: dest.categoryLabel,
      lat: dest.lat,
      lng: dest.lng,
      imageUrl: dest.imageUrl,
      notes: '',
      userTimeEstimate: '',
    };
    setStops((prev) => [...prev, newStop]);
    setNotice({ type: 'ok', text: `Added "${dest.name}" to Day ${targetDay}.` });
  };

  const handleRemoveStop = (stopId: string) => {
    setStops((prev) => prev.filter((s) => s.id !== stopId));
  };

  const handleMoveStop = (stopId: string, direction: -1 | 1) => {
    const target = stops.find((s) => s.id === stopId);
    if (!target) return;
    const sameDay = stops
      .filter((s) => s.dayNumber === target.dayNumber)
      .sort((a, b) => a.sortOrder - b.sortOrder);
    const idx = sameDay.findIndex((s) => s.id === stopId);
    const swapIdx = idx + direction;
    if (swapIdx < 0 || swapIdx >= sameDay.length) return;
    const reordered = [...sameDay];
    const [moved] = reordered.splice(idx, 1);
    reordered.splice(swapIdx, 0, moved);
    const updatedMap = new Map(reordered.map((s, i) => [s.id, i]));
    setStops((prev) =>
      prev.map((s) => (updatedMap.has(s.id) ? { ...s, sortOrder: updatedMap.get(s.id)! } : s)),
    );
  };

  const handleChangeStopDay = (stopId: string, nextDay: number) => {
    const clamped = Math.min(totalDays, Math.max(1, nextDay));
    const countInDay = stops.filter((s) => s.dayNumber === clamped && s.id !== stopId).length;
    setStops((prev) =>
      prev.map((s) => (s.id === stopId ? { ...s, dayNumber: clamped, sortOrder: countInDay } : s)),
    );
  };

  const handleUpdateStopField = (
    stopId: string,
    field: 'notes' | 'userTimeEstimate',
    value: string,
  ) => {
    setStops((prev) => prev.map((s) => (s.id === stopId ? { ...s, [field]: value } : s)));
  };

  const handleDaysChange = (nextDays: number) => {
    const clamped = Math.max(1, Math.min(14, nextDays || 1));
    setTotalDays(clamped);
    if (selectedAddDay > clamped) setSelectedAddDay(clamped);
    setStops((prev) =>
      prev.map((s) => (s.dayNumber > clamped ? { ...s, dayNumber: clamped } : s)),
    );
  };

  const handleSaveTrip = async () => {
    if (!user) {
      navigate('/auth');
      return;
    }
    if (tripName.trim().length < 2) {
      setNotice({ type: 'err', text: 'Please give your heritage trip a name.' });
      return;
    }
    setSavingTrip(true);
    setNotice(null);
    try {
      const payload = {
        name: tripName.trim(),
        startLocation: startLocation.trim(),
        startDate,
        totalDays,
        notes: tripNotes.trim(),
        stops: orderedStops.map((s, idx) => ({
          ...s,
          sortOrder: idx,
        })),
      };
      const url = activeTripId ? `/api/trips/${encodeURIComponent(activeTripId)}` : '/api/trips';
      const method = activeTripId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice({ type: 'err', text: data.error || 'Could not save itinerary.' });
        return;
      }
      if (data.trip?.id) setActiveTripId(data.trip.id);
      if (Array.isArray(data.trips)) setSavedTrips(data.trips);
      setNotice({
        type: 'ok',
        text: activeTripId ? 'Trip itinerary updated and saved.' : 'New heritage trip saved!',
      });
    } finally {
      setSavingTrip(false);
    }
  };

  const handleLoadTrip = (trip: SavedTrip) => {
    setActiveTripId(trip.id);
    setTripName(trip.name);
    setStartLocation(trip.startLocation);
    setStartDate(trip.startDate);
    setTotalDays(trip.totalDays);
    setTripNotes(trip.notes);
    setStops(trip.stops || []);
    setSelectedAddDay(1);
    setNotice({ type: 'ok', text: `Loaded "${trip.name}" into the planner.` });
  };

  const handleStartNewTrip = () => {
    setActiveTripId(null);
    setTripName('Karnataka Heritage Trail');
    setStartLocation('Bengaluru');
    setStartDate('');
    setTotalDays(3);
    setTripNotes('');
    setStops([]);
    setSelectedAddDay(1);
    setNotice(null);
  };

  const handleDeleteTrip = async (tripId: string) => {
    const res = await fetch(`/api/trips/${encodeURIComponent(tripId)}`, { method: 'DELETE' });
    if (res.ok) {
      setSavedTrips((prev) => prev.filter((t) => t.id !== tripId));
      if (activeTripId === tripId) {
        handleStartNewTrip();
      }
      setConfirmDeleteTripId(null);
      setNotice({ type: 'ok', text: 'Saved trip deleted.' });
    }
  };

  const todayIso = new Date().toISOString().slice(0, 10);
  const upcomingTrips = savedTrips.filter((t) => !t.startDate || t.startDate >= todayIso);
  const pastTrips = savedTrips.filter((t) => t.startDate && t.startDate < todayIso);

  const dayNumbers = Array.from({ length: totalDays }, (_, i) => i + 1);

  return (
    <div className="bg-[#FFFDF7] min-h-screen pb-20">
      {/* Masthead */}
      <section className="bg-[#FFFFFF] border-b border-[#EADEC8] py-12 lg:py-14 hh-no-print">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.18em] uppercase text-[#941D2A]">
              <span className="inline-block w-4 h-[2px] bg-[#F8C928]" aria-hidden="true" />
              <span>Karnataka Cultural Itinerary Builder</span>
            </p>
            <h1 className="mt-2.5 font-serif text-4xl sm:text-5xl font-medium text-[#292522] leading-[1.08]">
              Heritage Trip Planner
            </h1>
            <p className="mt-3 text-sm sm:text-base text-[#77716B] max-w-[66ch] leading-relaxed">
              Curate multi-day journeys across Karnataka&apos;s monuments, temple towns, hill forts,
              and living craft clusters. Plot your ordered stops on the map, add personal travel
              notes, save trips to your account, or print a clean itinerary sheet.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold border border-[#EADEC8] hover:border-[#C92332] bg-[#FFFDF7] text-[#292522] rounded-md whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5 text-[#C92332]" aria-hidden="true" />
              <span>Print Itinerary</span>
            </button>

            <button
              type="button"
              onClick={handleSaveTrip}
              disabled={savingTrip}
              className="hh-btn-interactive inline-flex items-center gap-2 px-5 py-2 text-xs font-semibold bg-[#C92332] hover:bg-[#941D2A] text-[#FFFFFF] rounded-md whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
            >
              <Save className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {!user
                  ? 'Sign In to Save Trip'
                  : savingTrip
                    ? 'Saving...'
                    : activeTripId
                      ? 'Update Saved Trip'
                      : 'Save Trip Itinerary'}
              </span>
            </button>
          </div>
        </div>
      </section>

      <div className="max-w-[1240px] mx-auto px-5 sm:px-8 pt-8 space-y-8">
        {notice && (
          <div
            className={`hh-no-print p-3.5 rounded-lg border flex items-center gap-2 text-xs sm:text-sm ${
              notice.type === 'ok'
                ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                : 'bg-[#C92332]/10 border-[#C92332]/40 text-[#941D2A]'
            }`}
          >
            {notice.type === 'ok' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{notice.text}</span>
          </div>
        )}

        {/* Saved Trips Bar (Authenticated Users) */}
        {user && (
          <section className="hh-no-print bg-[#FFFFFF] border border-[#EADEC8] rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#EADEC8]">
              <h2 className="font-serif text-xl text-[#292522] flex items-center gap-2">
                <FolderOpen className="w-5 h-5 text-[#C92332]" aria-hidden="true" />
                <span>My Saved Heritage Trips ({savedTrips.length})</span>
              </h2>
              <button
                type="button"
                onClick={handleStartNewTrip}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold bg-[#FBF6E8] hover:bg-[#F8C928]/40 text-[#941D2A] border border-[#EADEC8] rounded-md cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>New Blank Trip</span>
              </button>
            </div>

            {loadingTrips ? (
              <p className="text-xs text-[#77716B]">Loading saved itineraries...</p>
            ) : savedTrips.length === 0 ? (
              <p className="text-xs sm:text-sm text-[#77716B]">
                You haven&apos;t saved a Karnataka trip yet. Add destinations below and click{' '}
                <strong className="text-[#292522]">Save Trip Itinerary</strong>.
              </p>
            ) : (
              <div className="space-y-4">
                {upcomingTrips.length > 0 && (
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#941D2A] mb-2">
                      Upcoming &amp; Planned Trips
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                      {upcomingTrips.map((trip) => (
                        <div
                          key={trip.id}
                          className={`p-4 rounded-xl border transition-colors flex flex-col justify-between gap-3 ${
                            activeTripId === trip.id
                              ? 'bg-[#FBF6E8] border-[#C92332]'
                              : 'bg-[#FFFDF7] border-[#EADEC8]'
                          }`}
                        >
                          <div>
                            <p className="font-serif text-base font-semibold text-[#292522]">
                              {trip.name}
                            </p>
                            <p className="text-xs text-[#77716B] mt-0.5 tabular-nums">
                              {trip.totalDays} {trip.totalDays === 1 ? 'Day' : 'Days'} ·{' '}
                              {trip.stops.length} {trip.stops.length === 1 ? 'Stop' : 'Stops'}
                              {trip.startDate ? ` · ${trip.startDate}` : ''}
                            </p>
                          </div>
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <button
                              type="button"
                              onClick={() => handleLoadTrip(trip)}
                              className="font-semibold text-[#C92332] hover:underline cursor-pointer"
                            >
                              {activeTripId === trip.id ? 'Currently Open' : 'Open & Edit'}
                            </button>
                            {confirmDeleteTripId === trip.id ? (
                              <span className="inline-flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleDeleteTrip(trip.id)}
                                  className="text-[#C92332] font-semibold cursor-pointer"
                                >
                                  Confirm
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteTripId(null)}
                                  className="text-[#77716B] cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteTripId(trip.id)}
                                className="text-[#77716B] hover:text-[#C92332] cursor-pointer"
                                aria-label={`Delete ${trip.name}`}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {pastTrips.length > 0 && (
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#77716B] mb-2">
                      Past Trips
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                      {pastTrips.map((trip) => (
                        <div
                          key={trip.id}
                          className="p-4 rounded-xl border border-[#EADEC8] bg-[#FFFDF7] flex items-center justify-between gap-3"
                        >
                          <div>
                            <p className="font-serif text-sm font-semibold text-[#292522]">
                              {trip.name}
                            </p>
                            <p className="text-xs text-[#77716B] tabular-nums">
                              {trip.startDate} · {trip.stops.length} stops
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleLoadTrip(trip)}
                            className="text-xs font-semibold text-[#941D2A] hover:underline cursor-pointer"
                          >
                            View
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>
        )}

        {/* Main Planner Grid: Itinerary Sheet + Interactive Route Map */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left / Main: Trip Details & Day-by-Day Itinerary (Also Printable Sheet) */}
          <div className="lg:col-span-7 space-y-6 hh-print-sheet">
            {/* Print-Only Formal Header */}
            <div className="hidden hh-print-only pb-4 border-b-2 border-[#201C1B] mb-4">
              <p className="text-xs uppercase tracking-[0.18em] text-[#941D2A] font-semibold">
                HeritageHub · Karnataka Cultural Trip Itinerary
              </p>
              <h1 className="font-serif text-3xl text-[#201C1B] mt-1">{tripName}</h1>
              <p className="text-sm text-[#77716B] mt-1">
                {startLocation ? `Starting from ${startLocation} · ` : ''}
                {startDate ? `Planned Date: ${startDate} · ` : ''}
                {totalDays} {totalDays === 1 ? 'Day' : 'Days'} · {orderedStops.length} Destinations
              </p>
              {tripNotes && <p className="text-xs text-[#292522] mt-2">{tripNotes}</p>}
            </div>

            {/* Editable Trip Configuration Card */}
            <div className="hh-no-print bg-[#FFFFFF] border border-[#EADEC8] rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#EADEC8]">
                <h2 className="font-serif text-2xl text-[#292522] flex items-center gap-2">
                  <Route className="w-5 h-5 text-[#C92332]" aria-hidden="true" />
                  <span>Trip Overview</span>
                </h2>
                <span className="text-xs text-[#77716B] tabular-nums">
                  {orderedStops.length} {orderedStops.length === 1 ? 'Stop' : 'Stops'} Planned
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#292522] mb-1">
                    Trip Name
                  </label>
                  <input
                    type="text"
                    value={tripName}
                    onChange={(e) => setTripName(e.target.value)}
                    placeholder="e.g., Hoysala & Hampi Stone Trail"
                    className="w-full px-3 py-2 text-sm border border-[#EADEC8] rounded-md bg-[#FFFDF7]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#292522] mb-1">
                    Starting Location
                  </label>
                  <input
                    type="text"
                    value={startLocation}
                    onChange={(e) => setStartLocation(e.target.value)}
                    placeholder="e.g., Bengaluru, Mysuru, Hubballi"
                    className="w-full px-3 py-2 text-sm border border-[#EADEC8] rounded-md bg-[#FFFDF7]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#292522] mb-1">
                    Planned Travel Date
                  </label>
                  <div className="relative">
                    <Calendar className="w-3.5 h-3.5 text-[#77716B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 text-sm border border-[#EADEC8] rounded-md bg-[#FFFDF7]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#292522] mb-1">
                    Number of Days (1–14)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={14}
                    value={totalDays}
                    onChange={(e) => handleDaysChange(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm border border-[#EADEC8] rounded-md bg-[#FFFDF7] tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#292522] mb-1">
                  Personal Trip Notes (optional)
                </label>
                <textarea
                  rows={2}
                  value={tripNotes}
                  onChange={(e) => setTripNotes(e.target.value)}
                  placeholder="Packing reminders, preferred seasons, local cuisine to try, or guide contacts..."
                  className="w-full px-3 py-2 text-sm border border-[#EADEC8] rounded-md bg-[#FFFDF7]"
                />
              </div>
            </div>

            {/* Day-by-Day Itinerary */}
            <div className="space-y-4">
              {dayNumbers.map((day) => {
                const dayStops = orderedStops.filter((s) => s.dayNumber === day);
                return (
                  <div
                    key={day}
                    className="bg-[#FFFFFF] border border-[#EADEC8] rounded-2xl p-6 space-y-4"
                  >
                    <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#EADEC8]">
                      <h3 className="font-serif text-xl text-[#292522]">Day {day}</h3>
                      <span className="text-xs text-[#77716B] tabular-nums">
                        {dayStops.length} {dayStops.length === 1 ? 'stop' : 'stops'}
                      </span>
                    </div>

                    {dayStops.length === 0 ? (
                      <p className="text-xs sm:text-sm text-[#77716B] italic">
                        No destinations assigned to Day {day} yet. Select destinations from the
                        Karnataka Discovery Catalog below.
                      </p>
                    ) : (
                      <div className="space-y-4">
                        {dayStops.map((stop, idx) => {
                          const globalIdx = orderedStops.findIndex((x) => x.id === stop.id) + 1;
                          return (
                            <div
                              key={stop.id}
                              className="p-4 rounded-xl bg-[#FFFDF7] border border-[#EADEC8] space-y-3"
                            >
                              <div className="flex items-start justify-between gap-3">
                                <div className="flex items-start gap-3 min-w-0">
                                  <span className="w-7 h-7 rounded-full bg-[#C92332] text-[#FFFDF7] border-2 border-[#F8C928] text-xs font-bold flex items-center justify-center shrink-0 tabular-nums">
                                    {globalIdx}
                                  </span>
                                  <div className="min-w-0">
                                    <h4 className="font-serif text-lg font-medium text-[#292522] leading-snug">
                                      {stop.destinationName}
                                    </h4>
                                    <p className="text-xs text-[#77716B]">
                                      {stop.districtName} · {stop.categoryLabel}
                                    </p>
                                  </div>
                                </div>

                                <div className="hh-no-print flex items-center gap-1 shrink-0">
                                  <select
                                    aria-label={`Move ${stop.destinationName} to another day`}
                                    value={stop.dayNumber}
                                    onChange={(e) =>
                                      handleChangeStopDay(stop.id, Number(e.target.value))
                                    }
                                    className="px-2 py-1 text-[11px] border border-[#EADEC8] rounded bg-[#FFFFFF]"
                                  >
                                    {dayNumbers.map((dNum) => (
                                      <option key={dNum} value={dNum}>
                                        Day {dNum}
                                      </option>
                                    ))}
                                  </select>
                                  <button
                                    type="button"
                                    disabled={idx === 0}
                                    onClick={() => handleMoveStop(stop.id, -1)}
                                    className="p-1 text-[#77716B] hover:text-[#292522] disabled:opacity-30 cursor-pointer"
                                    aria-label="Move stop up"
                                  >
                                    <ArrowUp className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    disabled={idx === dayStops.length - 1}
                                    onClick={() => handleMoveStop(stop.id, 1)}
                                    className="p-1 text-[#77716B] hover:text-[#292522] disabled:opacity-30 cursor-pointer"
                                    aria-label="Move stop down"
                                  >
                                    <ArrowDown className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveStop(stop.id)}
                                    className="p-1 text-[#C92332] hover:bg-[#C92332]/10 rounded cursor-pointer"
                                    aria-label={`Remove ${stop.destinationName}`}
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>

                              {/* Editable User Notes & User-Entered Time Estimate */}
                              <div className="hh-no-print grid grid-cols-1 sm:grid-cols-12 gap-2.5 pl-10">
                                <input
                                  type="text"
                                  value={stop.notes}
                                  onChange={(e) =>
                                    handleUpdateStopField(stop.id, 'notes', e.target.value)
                                  }
                                  placeholder="Your personal visit notes..."
                                  className="sm:col-span-7 px-3 py-1.5 text-xs bg-[#FFFFFF] border border-[#EADEC8] rounded-md"
                                />
                                <input
                                  type="text"
                                  value={stop.userTimeEstimate}
                                  onChange={(e) =>
                                    handleUpdateStopField(
                                      stop.id,
                                      'userTimeEstimate',
                                      e.target.value,
                                    )
                                  }
                                  placeholder="Your estimate (e.g. 2 hrs, user-entered)"
                                  className="sm:col-span-5 px-3 py-1.5 text-xs bg-[#FFFFFF] border border-[#EADEC8] rounded-md"
                                />
                              </div>

                              {/* Print-Only Notes */}
                              {(stop.notes || stop.userTimeEstimate) && (
                                <div className="hidden hh-print-only pl-10 text-xs text-[#292522] space-y-0.5">
                                  {stop.userTimeEstimate && (
                                    <p>
                                      <strong>Planned Duration (User-Entered):</strong>{' '}
                                      {stop.userTimeEstimate}
                                    </p>
                                  )}
                                  {stop.notes && (
                                    <p>
                                      <strong>Notes:</strong> {stop.notes}
                                    </p>
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Interactive Route Map & Straight-Line Distance Breakdown */}
          <aside className="lg:col-span-5 space-y-5 hh-no-print lg:sticky lg:top-24">
            <div className="bg-[#FFFFFF] border border-[#EADEC8] rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#941D2A]">
                    Route Overview
                  </p>
                  <h2 className="font-serif text-xl text-[#292522]">Karnataka Route Map</h2>
                </div>
                {totalStraightLineKm > 0 && (
                  <span className="text-xs font-semibold text-[#941D2A] tabular-nums">
                    ~{totalStraightLineKm} km air dist.
                  </span>
                )}
              </div>

              <TripRouteMap stops={orderedStops} />

              <p className="text-[11px] text-[#77716B] leading-relaxed">
                Distances shown below are <strong className="text-[#292522]">approximate straight-line distances</strong>{' '}
                between monument coordinates (live road routing and driving durations are not
                integrated). Add your own time estimates in each stop card.
              </p>

              {routeLegs.length > 0 && (
                <div className="pt-3 border-t border-[#EADEC8] space-y-2 max-h-56 overflow-y-auto pr-1">
                  {routeLegs.map((leg, i) => (
                    <div
                      key={`${leg.from}-${leg.to}-${i}`}
                      className="flex items-center justify-between gap-3 text-xs py-1.5 border-b border-[#EADEC8]/60 last:border-b-0"
                    >
                      <span className="text-[#292522] truncate">
                        {i + 1}. {leg.from} → {leg.to}
                      </span>
                      <span className="font-semibold text-[#941D2A] whitespace-nowrap shrink-0 tabular-nums">
                        ~{leg.km} km (straight-line)
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {!user && (
              <div className="bg-[#FBF6E8] border border-[#EADEC8] rounded-2xl p-5 space-y-2">
                <p className="font-serif text-lg text-[#292522]">Save Multiple Trips</p>
                <p className="text-xs text-[#77716B] leading-relaxed">
                  Sign in to save this itinerary to your HeritageHub account, revisit upcoming or
                  past trips anytime, and sync across sessions.
                </p>
                <Link
                  to="/auth"
                  className="inline-block mt-1 text-xs font-semibold text-[#C92332] hover:underline"
                >
                  Sign In or Create Account →
                </Link>
              </div>
            )}
          </aside>
        </div>

        {/* Discover Karnataka Destinations Catalog */}
        <section className="hh-no-print pt-6 border-t border-[#EADEC8] space-y-5">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#941D2A]">
                <Compass className="w-3.5 h-3.5 text-[#C92332]" aria-hidden="true" />
                <span>Discover Karnataka Destinations</span>
              </p>
              <h2 className="mt-1 font-serif text-2xl sm:text-3xl text-[#292522]">
                Add Monuments &amp; Cultural Stops to Your Itinerary
              </h2>
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#292522] bg-[#FBF6E8] border border-[#EADEC8] px-3.5 py-2 rounded-md self-start md:self-auto">
              <span>Add selected stops to:</span>
              <select
                value={selectedAddDay}
                onChange={(e) => setSelectedAddDay(Number(e.target.value))}
                className="bg-[#FFFFFF] border border-[#EADEC8] rounded px-2 py-1 text-xs font-semibold text-[#941D2A]"
              >
                {dayNumbers.map((dNum) => (
                  <option key={dNum} value={dNum}>
                    Day {dNum}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {/* Filter Row */}
          <div className="bg-[#FFFFFF] border border-[#EADEC8] rounded-xl p-4 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search
                className="w-4 h-4 text-[#77716B] absolute left-3 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Hampi, Mysuru Palace, Belur, Bidar Fort, Udupi..."
                className="w-full pl-9 pr-3 py-2 text-xs border border-[#EADEC8] rounded-md bg-[#FFFDF7]"
              />
            </div>

            <select
              aria-label="Filter destinations by district"
              value={districtFilter}
              onChange={(e) => setDistrictFilter(e.target.value)}
              className="px-3 py-2 text-xs border border-[#EADEC8] rounded-md bg-[#FFFDF7]"
            >
              <option value="all">All 31 Districts</option>
              {districts.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter destinations by category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-2 text-xs border border-[#EADEC8] rounded-md bg-[#FFFDF7]"
            >
              <option value="all">All Destination Types</option>
              <option value="Signature Monument">Signature Monuments (31)</option>
              <option value="Architectural Heritage">Architectural Heritage</option>
              <option value="Festival & Tradition">Festivals &amp; Traditions</option>
              <option value="Arts & Crafts">Arts &amp; Crafts</option>
              <option value="Culinary Heritage">Culinary Heritage</option>
            </select>
          </div>

          {filteredDestinations.length === 0 ? (
            <div className="bg-[#FFFFFF] border border-[#EADEC8] rounded-2xl p-10 text-center text-sm text-[#77716B]">
              No destinations matched your filter criteria.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredDestinations.slice(0, 36).map((dest) => {
                const alreadyAdded = stops.some((s) => s.destinationId === dest.id);
                return (
                  <article
                    key={dest.id}
                    className="bg-[#FFFFFF] border border-[#EADEC8] rounded-2xl overflow-hidden flex flex-col justify-between shadow-[0_4px_14px_rgba(32,28,27,0.03)]"
                  >
                    <div>
                      {dest.imageUrl && (
                        <HeritageImage
                          src={dest.imageUrl}
                          alt={dest.name}
                          containerClassName="aspect-[16/10] w-full border-b border-[#EADEC8]"
                        />
                      )}
                      <div className="p-5 space-y-2">
                        <p className="text-xs text-[#941D2A] font-semibold">
                          {dest.districtName} · {dest.categoryLabel}
                        </p>
                        <h3 className="font-serif text-lg font-medium text-[#292522] leading-snug">
                          {dest.name}
                        </h3>
                        <p className="text-xs text-[#77716B] line-clamp-3 leading-relaxed">
                          {dest.description}
                        </p>
                      </div>
                    </div>

                    <div className="px-5 pb-5 pt-2 flex items-center justify-between gap-3">
                      {dest.districtId ? (
                        <Link
                          to={`/district/${dest.districtId}`}
                          className="inline-flex items-center gap-1 text-xs font-medium text-[#77716B] hover:text-[#941D2A]"
                        >
                          <MapPin className="w-3 h-3 text-[#C92332]" aria-hidden="true" />
                          <span>Explore Tree</span>
                        </Link>
                      ) : (
                        <span />
                      )}

                      <button
                        type="button"
                        onClick={() => handleAddStop(dest)}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                          alreadyAdded
                            ? 'bg-[#FBF6E8] text-[#941D2A] border border-[#C92332]/40'
                            : 'bg-[#C92332] hover:bg-[#941D2A] text-[#FFFFFF]'
                        }`}
                      >
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>
                          {alreadyAdded ? `Add Again (Day ${selectedAddDay})` : `Add to Day ${selectedAddDay}`}
                        </span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
