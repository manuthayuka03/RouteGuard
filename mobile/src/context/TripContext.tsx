import React, {
  createContext,
  useContext,
  useState,
  ReactNode,
} from 'react';

// Trip alert type
export type TripAlert = {
  id: string;
  type: string;
  title: string;
  description: string;
  time: string;
};

// Active trip information
export type ActiveTrip = {
  tripId: string;
  startedAt: number;
  alerts: TripAlert[];
};

// Completed trip information
export type CompletedTrip = {
  tripId: string;
  startedAt: number;
  completedAt: number;
  durationSeconds: number;
  alerts: TripAlert[];
};

// Shared trip state
type TripState = {
  activeTrip: ActiveTrip | null;
  completedTrips: CompletedTrip[];
};

// Context type
type TripContextType = {
  activeTrip: ActiveTrip | null;
  completedTrips: CompletedTrip[];
  startTrip: (tripId: string) => void;
  addAlert: (tripId: string, alert: TripAlert) => void;
  completeTrip: (tripId: string) => void;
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

      const alreadyCompleted = previous.completedTrips.some(
        (trip) => trip.tripId === tripId
      );

      if (alreadyCompleted) {
        return previous;
      }

      return {
        ...previous,
        activeTrip: {
          tripId,
          startedAt,
          alerts: [],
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

      const alreadyExists = currentTrip.alerts.some(
        (item) => item.id === alert.id
      );

      if (alreadyExists) {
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

  // Complete the current trip
  const completeTrip = (tripId: string) => {

    const completedAt = Date.now();

    setState((previous) => {

      const currentTrip = previous.activeTrip;

      if (!currentTrip || currentTrip.tripId !== tripId) {
        return previous;
      }

      const durationSeconds = Math.max(
        0,
        Math.floor(
          (completedAt - currentTrip.startedAt) / 1000
        )
      );

      const completedTrip: CompletedTrip = {
        tripId: currentTrip.tripId,
        startedAt: currentTrip.startedAt,
        completedAt,
        durationSeconds,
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

  // Check whether a trip is active
  const isTripActive = (tripId: string) => {
    return activeTrip?.tripId === tripId;
  };

  // Check whether a trip is completed
  const isTripCompleted = (tripId: string) => {
    return completedTrips.some(
      (trip) => trip.tripId === tripId
    );
  };

  // Clear trip information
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

// Access shared trip information
export function useTrip() {

  const context = useContext(TripContext);

  if (!context) {
    throw new Error(
      'useTrip must be used within TripProvider'
    );
  }

  return context;

}