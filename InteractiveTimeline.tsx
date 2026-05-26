export interface Activity {
  id: string;
  time: string;
  activity: string;
  description: string;
  estimatedCost: string;
  vibeScore: string;
  votes: number;
}

export interface DayItinerary {
  day: number;
  theme: string;
  activities: Activity[];
}

export interface PackingItem {
  id: string;
  item: string;
  category: 'ropa' | 'tecnología' | 'documentos' | 'diversión' | 'general';
  assignedTo: string;
}

export interface Expense {
  id: string;
  description: string;
  amount: number;
  paidBy: string; // Name of who paid
}

export interface ChatMessage {
  id: string;
  sender: string;
  text: string;
  timestamp: string;
}

export interface TripState {
  title: string;
  destination: string;
  duration: number;
  vibe: string;
  budget: string;
  groupSize: number;
  companions: string[];
  itinerary: DayItinerary[];
  packingList: PackingItem[];
  groupChallenges: string[];
  budgetBreakdown: {
    alojamiento: string;
    comida: string;
    ocio: string;
    transporte: string;
  };
  isMock?: boolean;
}

export interface TravelPackageTemplate {
  id: string;
  title: string;
  destination: string;
  description: string;
  duration: number;
  vibe: string;
  budget: 'bajo' | 'medio' | 'alto';
  image: string;
  companionsCount: number;
  suggestedFriends: string[];
}
