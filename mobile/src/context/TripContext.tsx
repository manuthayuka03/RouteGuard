import React, {
  createContext,
  useContext,
  useState,
  ReactNode,
} from 'react';

export type TripAlert = {
  id: string;
  type: string;
  title: string;
  description: string;
  time: string;
};

export type TripEvent =
  | 'normal'
  | 'deviation'
  | 'stop'
  | 'gps'
  | 'delay'
  | 'speed';

export type ActiveTrip = {
  tripId: string;
  startedAt: number;
  alerts: TripAlert[];
  currentEvent: TripEvent;
};

export type CompletedTrip = {
  tripId: string;
  startedAt: number;
  completedAt: number;
  durationSeconds: number;
  alerts: TripAlert[];
};

type TripState = {
  activeTrip: ActiveTrip | null;
  completedTrips: CompletedTrip[];
};

type TripContextType = {
  activeTrip: ActiveTrip | null;
  completedTrips: CompletedTrip[];
  startTrip: (tripId: string) => void;
  addAlert: (tripId: string, alert: TripAlert) => void;
  setTripEvent: (
    tripId: string,
    event: TripEvent,
    alert?: TripAlert
  ) => void;
  completeTrip: (
    tripId: string,
    completedAt?: number
  ) => void;
  isTripActive: (tripId: string) => boolean;
  isTripCompleted: (tripId: string) => boolean;
  resetTripState: () => void;
};

type TripProviderProps = {
  children: ReactNode;
};

const TripContext = createContext<TripContextType | undefined>(
  undefined
);

export function TripProvider({ children }: TripProviderProps) {
  const [state, setState] = useState<TripState>({
    activeTrip: null,
    completedTrips: [],
  });

  const { activeTrip, completedTrips } = state;

  // Start a new trip
  const startTrip = (tripId: string) => {
    const startedAt = Date.now();

    setState((previous) => {
      if (previous.activeTrip) {
        return previous;
      }

      if (
        previous.completedTrips.some(
          (trip) => trip.tripId === tripId
        )
      ) {
        return previous;
      }

      return {
        ...previous,
        activeTrip: {
          tripId,
          startedAt,
          alerts: [],
          currentEvent: 'normal',
        },
      };
    });
  };

  // Record an alert for the active trip
  const addAlert = (tripId: string, alert: TripAlert) => {
    setState((previous) => {
      const currentTrip = previous.activeTrip;

      if (!currentTrip || currentTrip.tripId !== tripId) {
        return previous;
      }

      if (
        currentTrip.alerts.some(
          (item) => item.id === alert.id
        )
      ) {
        return previous;
      }

      return {
        ...previous,
        activeTrip: {
          ...currentTrip,
          alerts: [alert, ...currentTrip.alerts],
        },
      };
    });
  };

  // Save the current simulated event and alert
  const setTripEvent = (
    tripId: string,
    event: TripEvent,
    alert?: TripAlert
  ) => {
    setState((previous) => {
      const currentTrip = previous.activeTrip;

      if (
        !currentTrip ||
        currentTrip.tripId !== tripId ||
        currentTrip.currentEvent === event
      ) {
        return previous;
      }

      const alerts =
        alert &&
        !currentTrip.alerts.some(
          (item) => item.id === alert.id
        )
          ? [alert, ...currentTrip.alerts]
          : currentTrip.alerts;

      return {
        ...previous,
        activeTrip: {
          ...currentTrip,
          currentEvent: event,
          alerts,
        },
      };
    });
  };

  // Complete the current trip
  const completeTrip = (
    tripId: string,
    completedAt = Date.now()
  ) => {
    setState((previous) => {
      const currentTrip = previous.activeTrip;

      if (!currentTrip || currentTrip.tripId !== tripId) {
        return previous;
      }

      const completedTrip: CompletedTrip = {
        tripId: currentTrip.tripId,
        startedAt: currentTrip.startedAt,
        completedAt,
        durationSeconds: Math.max(
          0,
          Math.floor(
            (completedAt - currentTrip.startedAt) / 1000
          )
        ),
        alerts: currentTrip.alerts,
      };

      return {
        activeTrip: null,
        completedTrips: [
          completedTrip,
          ...previous.completedTrips,
        ],
      };
    });
  };

  const isTripActive = (tripId: string) =>
    activeTrip?.tripId === tripId;

  const isTripCompleted = (tripId: string) =>
    completedTrips.some(
      (trip) => trip.tripId === tripId
    );

  const resetTripState = () => {
    setState({
      activeTrip: null,
      completedTrips: [],
    });
  };

  return (
    <TripContext.Provider
      value={{
        activeTrip,
        completedTrips,
        startTrip,
        addAlert,
        setTripEvent,
        completeTrip,
        isTripActive,
        isTripCompleted,
        resetTripState,
      }}
    >
      {children}
    </TripContext.Provider>
  );
}

export function useTrip() {
  const context = useContext(TripContext);

  if (!context) {
    throw new Error(
      'useTrip must be used within TripProvider'
    );
  }

  return context;
}