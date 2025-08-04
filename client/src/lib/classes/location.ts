//All classes to store locations for display as list

import type { Category } from "$lib/enums/loc_category";

export class Location {
  public id: number;
  public category: Category;
  public name: string;
  public address: string;
  public plz: number;
  public city: string;
  public website: string;
  public email: string;
  public phone: string;
  public description: string;
  public ambience: string;
  public parking: string;
  public opening_hours: string;
  public rating: number;

  //Either location or all of the other member variables have to be not null!
  constructor (
    location?: Location,

    id_?: number,
    category_?: Category,
    name_?: string,
    address_?: string,
    plz_?: number,
    city_?: string,
    website_?: string,
    email_?: string,
    phone_?: string,
    description_?: string,
    ambience_?: string,
    parking_?: string,
    opening_hours_?: string,
    rating_?: number
  ) {
    if (location != null) {
      this.id = location.id;
      this.category = location.category;
      this.name = location.name;
      this.address = location.address;
      this.plz = location.plz;
      this.city = location.city;
      this.website = location.website;
      this.email = location.email;
      this.phone = location.phone;
      this.description = location.description;
      this.ambience = location.ambience;
      this.parking = location.parking;
      this.opening_hours = location.opening_hours;
      this.rating = location.rating;
      return;
    }

    this.id = id_!;
    this.category = category_!;
    this.name = name_!;
    this.address = address_!;
    this.plz = plz_!;
    this.city = city_!;
    this.website = website_!;
    this.email = email_!;
    this.phone = phone_!;
    this.description = description_!;
    this.ambience = ambience_!;
    this.parking = parking_!;
    this.opening_hours = opening_hours_!;
    this.rating = rating_!;
  }
}

export class Restaurant extends Location {
  public type: string;
  public cuisine: string;
  public info: string;
  public price: string;
  public seating: boolean;
  public takeaway: boolean;
  public pet_friendly: boolean;

  constructor(
    location: Location,

    type_: string,
    cuisine_: string,
    info_: string,
    price_: string,
    seating_: boolean,
    takeaway_: boolean,
    pet_friendly_: boolean
  ) {
    super(location);

    this.type = type_;
    this.cuisine = cuisine_;
    this.info = info_;
    this.price = price_;
    this.seating = seating_;
    this.takeaway = takeaway_;
    this.pet_friendly = pet_friendly_;
  }
}

export class Gym extends Location {
  public trainers_available: boolean;
  public classes: string; //Could be array - if needed easy convert -> split by ,
  public free_trial: boolean;
  public membership_required: boolean;
  public sauna_wellness: boolean;
  public equipment: string;
  public personal_training: boolean;
  public childcare: boolean;

  constructor(
    location: Location,

    trainers_available_: boolean,
    classes_: string,
    free_trial_: boolean,
    membership_required_: boolean,
    sauna_wellness_: boolean,
    equipment_: string,
    personal_training_: boolean,
    childcare_: boolean
  ) {
    super(location);

    this.trainers_available = trainers_available_;
    this.classes = classes_;
    this.free_trial = free_trial_;
    this.membership_required = membership_required_;
    this.sauna_wellness = sauna_wellness_;
    this.equipment = equipment_;
    this.personal_training = personal_training_;
    this.childcare = childcare_;
  }
}

export class CoWorking extends Location {
  public internet_speed: string;
  public meeting_rooms: string;
  public kitchen: string;
  public seating: string;
  public activities: string;

  constructor(
    location: Location,

    internet_speed_: string,
    meeting_rooms_: string,
    kitchen_: string,
    seating_: string,
    activities_: string
  ) {
    super(location);

    this.internet_speed = internet_speed_;
    this.meeting_rooms = meeting_rooms_;
    this.kitchen = kitchen_;
    this.seating = seating_;
    this.activities = activities_;
  }
}