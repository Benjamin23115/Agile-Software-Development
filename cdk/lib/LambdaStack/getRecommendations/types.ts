
// payload
export type payload = {
    isArabicUser: boolean;
    mood: string;
    category: string;
}

export type recommendation = {
    address?: string | null;
    category?: string | null;
    hasOnsiteChildcare?: boolean | null;
    city?: string | null;
    classesOffered?: string[] | null;
    communityActivities?: string | null;
    description?: string | null;
    email?: string | null;
    equipmentVariety?: string | null;
    hasFreeTrial?: boolean | null;
    internetSpeed?: string | null;
    hasKitchen?: boolean | null;
    meetingRooms?: number | null;
    isMembershipRequired?: boolean | null;
    name?: string | null;
    openingHours?: string | null;
    hasPersonalTraining?: string | null;
    isPetFriendly?: boolean | null;
    phoneNumber?: string | null;
    plz?: number | null;
    isSaunaOrWellness?: boolean | null;
    seatingType?: string | null;
    hasTakeawayOrDelivery?: boolean | null;
    hasTrainersAvailable?: boolean | null;
    UUID?: string | null;
    website?: string | null;
    experienceLevel: string | null;
    extras?: string | null;
    guideLanguage?: string | null;
    horseType?: string | null;
    mood?: string | null;
    ridingStyle?: string | null;
    targetGroup?: string | null;
    timeOfDay?: string | null;
    typeOfPlace?: string | null;
}

// response
export type response = {
    recommedentations: recommendation[];
}