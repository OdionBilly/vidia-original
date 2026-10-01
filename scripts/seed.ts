import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { sql } from "drizzle-orm";
import { inferCountryCode } from "../src/lib/countries";
import { slugify } from "../src/lib/format";
import { db } from "../src/server/db";
import {
  applications,
  auditions,
  awards,
  comments,
  guilds,
  historyEras,
  jobs,
  movies,
  newsArticles,
  payments,
  plans,
  practitioners,
  ratings,
  subscriptions,
  users,
} from "../src/server/db/schema";
import { hashPassword } from "../src/server/passwords";

function load<T>(name: string): T {
  return JSON.parse(readFileSync(resolve(process.cwd(), "data/seed", name), "utf8")) as T;
}

function text(value: unknown) {
  return typeof value === "string" ? value : "";
}

function list(value: unknown) {
  return Array.isArray(value) ? value.filter((item) => typeof item === "string") : [];
}

export async function seed() {
  await db.execute(sql.raw(`TRUNCATE TABLE
    notifications, payments, subscriptions, applications, comments, ratings,
    contact_messages, auditions, practitioners, news_articles, movies, awards,
    guilds, history_eras, jobs, plans, sessions, users
    RESTART IDENTITY CASCADE`));

  const adminPassword = await hashPassword("HubAdmin!2026");
  const talentPassword = await hashPassword("Talent!2026");
  const studioPassword = await hashPassword("Studio!2026");

  const [admin] = await db
    .insert(users)
    .values({
      email: "admin@thenollywoodhub.test",
      name: "Hub Editor",
      passwordHash: adminPassword,
      role: "admin",
      countryCode: "NG",
    })
    .returning();
  const [talent] = await db
    .insert(users)
    .values({
      email: "talent@thenollywoodhub.test",
      name: "Chioma Okeke",
      passwordHash: talentPassword,
      role: "member",
      countryCode: "NG",
    })
    .returning();
  const [studio] = await db
    .insert(users)
    .values({
      email: "studio@thenollywoodhub.test",
      name: "Jade Osiberu Productions",
      passwordHash: studioPassword,
      role: "member",
      countryCode: "NG",
    })
    .returning();

  type RawPractitioner = {
    full_name: string;
    category: string;
    location?: string;
    experience_years?: number;
    availability?: string;
    rate_range?: string;
    bio?: string;
    email?: string;
    phone?: string;
    instagram?: string;
    website?: string;
    showreel_url?: string;
    clip_url?: string;
    profile_photo?: string;
    notable_works?: string[];
    secondary_roles?: string[];
    featured?: boolean;
  };

  const rawPeople = load<RawPractitioner[]>("Practitioner.json");
  for (const person of rawPeople) {
    const bio =
      person.full_name === "Susan Liz"
        ? "Lagos-based actor available for film, television, and commercial work."
        : text(person.bio);
    const rate = text(person.rate_range).replace(/^#/, "₦");
    await db.insert(practitioners).values({
      fullName: person.full_name,
      category: person.category,
      location: text(person.location),
      countryCode: inferCountryCode(text(person.location)),
      experienceYears: Math.round(person.experience_years ?? 0),
      availability: text(person.availability) || "Available",
      rateRange: rate,
      bio,
      email: text(person.email),
      phone: text(person.phone),
      instagram: text(person.instagram),
      website: text(person.website),
      showreelUrl: text(person.showreel_url),
      clipUrl: text(person.clip_url),
      profilePhoto: text(person.profile_photo),
      notableWorks: list(person.notable_works),
      secondaryRoles: list(person.secondary_roles),
      featured: Boolean(person.featured),
    });
  }

  const [chioma] = await db
    .insert(practitioners)
    .values({
      userId: talent.id,
      fullName: "Chioma Okeke",
      category: "Actor",
      location: "Lagos, Nigeria",
      countryCode: "NG",
      experienceYears: 4,
      availability: "Available",
      rateRange: "₦80,000 - ₦400,000 per project",
      bio: "Screen actor working between Lagos features and short-form drama. Comfortable with self-tapes and on-set work across English, Igbo, and Nigerian Pidgin.",
      email: "talent@thenollywoodhub.test",
      phone: "+234 801 000 0000",
      instagram: "chioma.okeke",
      profilePhoto: "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=800&h=1000&fit=crop",
      notableWorks: ["Island Market", "Third Mainland"],
    })
    .returning();

  await db.insert(practitioners).values([
    {
      fullName: "Ama Serwaa",
      category: "Actor",
      location: "Accra, Ghana",
      countryCode: "GH",
      experienceYears: 9,
      availability: "Available for Select Projects",
      rateRange: "GH₵2,000 - GH₵12,000 per project",
      bio: "Ghanaian actor moving between Accra television and co-productions with Lagos. Known for quiet, precise performances in contemporary drama.",
      email: "ama@example.com",
      instagram: "ama.serwaa",
      profilePhoto: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=800&h=1000&fit=crop",
      notableWorks: ["Accra After Rain", "The Ferry"],
      featured: true,
    },
    {
      fullName: "Wanjiku Mwangi",
      category: "Director",
      location: "Nairobi, Kenya",
      countryCode: "KE",
      experienceYears: 11,
      availability: "Available",
      rateRange: "KES 150,000 - KES 800,000 per project",
      bio: "Director of photography-trained filmmaker shooting drama and branded films across Nairobi and the coast.",
      email: "wanjiku@example.com",
      profilePhoto: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=800&h=1000&fit=crop",
      notableWorks: ["Railway Children", "Night Market"],
    },
    {
      fullName: "Thabo Molefe",
      category: "Cinematographer",
      location: "Johannesburg, South Africa",
      countryCode: "ZA",
      experienceYears: 14,
      availability: "Busy",
      rateRange: "R8,000 - R25,000 per day",
      bio: "Cinematographer working on series and commercials, with a preference for available light and night exteriors.",
      email: "thabo@example.com",
      profilePhoto: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=800&h=1000&fit=crop",
      notableWorks: ["Gold Dust", "Inner City"],
    },
  ]);

  type RawNews = {
    title: string;
    excerpt?: string;
    content?: string;
    category?: string;
    author_name?: string;
    cover_image?: string;
    featured?: boolean;
    tags?: string[];
  };
  for (const article of load<RawNews[]>("NewsArticle.json")) {
    await db.insert(newsArticles).values({
      slug: slugify(article.title),
      title: article.title,
      excerpt: text(article.excerpt),
      content: text(article.content),
      category: text(article.category) || "Industry News",
      authorName: text(article.author_name) || "TheNollyWoodHub Editorial",
      coverImage: text(article.cover_image),
      featured: Boolean(article.featured),
      countryCode: "NG",
      tags: list(article.tags),
    });
  }

  type RawMovie = {
    title: string;
    synopsis?: string;
    tagline?: string;
    director?: string;
    producer?: string;
    genre?: string[];
    status?: string;
    rating?: number;
    poster_url?: string;
    trailer_url?: string;
    release_platforms?: string[];
    release_date?: string;
    featured?: boolean;
  };
  for (const movie of load<RawMovie[]>("Movie.json")) {
    await db.insert(movies).values({
      title: movie.title,
      synopsis: text(movie.synopsis),
      tagline: text(movie.tagline),
      director: text(movie.director),
      producer: text(movie.producer),
      genres: list(movie.genre),
      status: text(movie.status) || "Coming Soon",
      rating: movie.rating ?? 0,
      posterUrl: text(movie.poster_url),
      trailerUrl: text(movie.trailer_url),
      platforms: list(movie.release_platforms),
      releaseDate: movie.release_date || null,
      countryCode: "NG",
      featured: Boolean(movie.featured),
    });
  }
  await db.insert(movies).values({
    title: "Accra After Rain",
    synopsis: "A radio host and a ferry captain share one long night after a storm shuts the harbour, and decide whether to leave the city.",
    tagline: "The city waits. They don't.",
    director: "Kwesi Mensah",
    producer: "Labadi Pictures",
    genres: ["Drama", "Romance"],
    status: "Streaming",
    rating: 4.2,
    posterUrl: "https://images.unsplash.com/photo-1485846234645-a62644f84728?w=400&h=600&fit=crop",
    platforms: ["Showmax"],
    releaseDate: "2025-08-12",
    countryCode: "GH",
    featured: true,
  });

  type RawAward = {
    year: number;
    category: string;
    winner_name: string;
    movie_title?: string;
    description?: string;
    nominees?: string[];
  };
  for (const award of load<RawAward[]>("Award.json")) {
    await db.insert(awards).values({
      year: Math.round(award.year),
      category: award.category,
      winnerName: award.winner_name,
      movieTitle: text(award.movie_title),
      description: text(award.description),
      nominees: list(award.nominees),
      countryCode: "NG",
    });
  }

  await db.insert(guilds).values([
    { name: "Actors Guild of Nigeria", abbreviation: "AGN", description: "The foremost body representing actors and performers in Nigeria, established to protect the rights and welfare of its members.", foundedYear: 1992, category: "Performance", countryCode: "NG" },
    { name: "Directors Guild of Nigeria", abbreviation: "DGN", description: "Represents film and TV directors in Nigeria, promoting standards of excellence in directing.", foundedYear: 2001, category: "Direction", countryCode: "NG" },
    { name: "Association of Movie Producers", abbreviation: "AMP", description: "An umbrella body for movie producers in Nigeria, fostering professionalism and business standards.", foundedYear: 1993, category: "Production", countryCode: "NG" },
    { name: "Nigerian Film Corporation", abbreviation: "NFC", description: "A federal body responsible for nurturing and facilitating the growth of the Nigerian film industry.", foundedYear: 1979, category: "Regulatory", countryCode: "NG" },
    { name: "National Film and Video Censors Board", abbreviation: "NFVCB", description: "Regulates film and video content in Nigeria and keeps a public standard for release.", foundedYear: 1993, category: "Regulatory", countryCode: "NG" },
    { name: "Cinematographers Association of Nigeria", abbreviation: "CAN", description: "Represents cinematographers and directors of photography across film and television.", foundedYear: 2004, category: "Cinematography", countryCode: "NG" },
  ]);

  await db.insert(historyEras).values([
    {
      sortOrder: 1,
      era: "The Pioneer Era",
      years: "1960s–1970s",
      tone: "amber",
      description: "The foundation of Nigerian cinema was laid by filmmakers who insisted on telling African stories in African voices.",
      events: [
        { year: 1960, event: "Nigeria gains independence. The idea of a national cinema starts to take shape." },
        { year: 1963, event: "Herbert Ogunde, often called the father of Nigerian theatre, begins moving stage work toward film." },
        { year: 1972, event: "Hubert Ogunde releases Aropin N'tenia, an early feature-length Nigerian film." },
        { year: 1976, event: "The Nigerian Film Corporation is established to develop a national film policy." },
        { year: 1979, event: "Moses Olaiya (Baba Sala) produces Orun Mooru and helps open the door for Yoruba cinema." },
      ],
      pioneers: ["Herbert Ogunde", "Moses Olaiya (Baba Sala)", "Ola Balogun", "Eddie Ugbomah"],
      countryCode: "NG",
    },
    {
      sortOrder: 2,
      era: "The Home Video Revolution",
      years: "1980s–1990s",
      tone: "gold",
      description: "Video technology made production cheap enough for a huge, local, and distinctly Nigerian film culture.",
      events: [
        { year: 1992, event: "Living in Bondage, from Kenneth Nnebue and Okechukwu Ogunjiofor, marks the birth of modern Nollywood on VHS." },
        { year: 1992, event: "The Actors Guild of Nigeria is formally established." },
        { year: 1994, event: "Output passes 200 films a year. The home-video market is in full swing." },
        { year: 1999, event: "Stars such as Pete Edochie, Genevieve Nnaji, and Ramsey Nouah become household names across the region." },
      ],
      pioneers: ["Kenneth Nnebue", "Amaka Igwe", "Pete Edochie", "Genevieve Nnaji", "Omotola Jalade", "Ramsey Nouah"],
      countryCode: "NG",
    },
    {
      sortOrder: 3,
      era: "The Expansion Era",
      years: "2000s–2010s",
      tone: "emerald",
      description: "Cinema halls return, festivals pay attention, and Nigerian films start to travel with real budgets behind them.",
      events: [
        { year: 2005, event: "International press starts describing Nollywood as one of the world's largest film industries by volume." },
        { year: 2008, event: "Africa Magic carries Nigerian series and films to living rooms across the continent." },
        { year: 2013, event: "Half of a Yellow Sun premieres internationally and widens the audience for Nigerian literary adaptations." },
        { year: 2016, event: "The Wedding Party becomes a box-office landmark at home." },
        { year: 2018, event: "King of Boys resets expectations for the Nigerian thriller." },
      ],
      pioneers: ["Tunde Kelani", "Kemi Adetiba", "Kunle Afolayan", "Biyi Bandele", "EbonyLife Films"],
      countryCode: "NG",
    },
    {
      sortOrder: 4,
      era: "The Streaming Age",
      years: "2020s – Present",
      tone: "purple",
      description: "Global streamers put African series in front of audiences far from the cities where they were shot.",
      events: [
        { year: 2020, event: "Lionheart, directed by Genevieve Nnaji, becomes a landmark Netflix acquisition for Nigerian cinema." },
        { year: 2021, event: "Series such as Blood Sisters show that local stories can be commissioned at streaming scale." },
        { year: 2022, event: "Gangs of Lagos and Anikulapo travel widely and pull new viewers toward Nigerian film." },
        { year: 2024, event: "TheNollyWoodHub opens as a directory for the people who make the work." },
      ],
      pioneers: ["Mo Abudu", "Jade Osiberu", "Mildred Okwo", "Genevieve Nnaji", "Ramsey Nouah"],
      countryCode: "NG",
    },
  ]);

  await db.insert(jobs).values([
    { title: "Community Manager", type: "Full-time", location: "Lagos, Nigeria (Hybrid)", description: "Grow and engage the community of filmmakers, actors, and crew across social channels and in the product.", countryCode: "NG" },
    { title: "Content Writer — Nollywood Beat", type: "Contract", location: "Remote", description: "Cover industry news, premieres, and interviews for the Hub's news desk.", countryCode: "NG" },
    { title: "Partnerships Lead", type: "Full-time", location: "Lagos, Nigeria", description: "Build relationships with producers, guilds, and brands so more real opportunities land on the platform.", countryCode: "NG" },
    { title: "Frontend Engineer", type: "Full-time", location: "Remote", description: "Craft fast pages for talent discovery, auditions, and profiles, with care for low-bandwidth connections.", countryCode: "NG" },
  ]);

  type RawAudition = {
    title: string;
    production_title?: string;
    production_type?: string;
    status?: string;
    location?: string;
    is_online?: boolean;
    audition_date?: string;
    deadline?: string;
    description?: string;
    requirements?: string;
    roles_available?: string[];
    producer_name?: string;
    contact_email?: string;
    contact_phone?: string;
  };
  const rawAuditions = load<RawAudition[]>("Audition.json");
  const insertedAuditions = [];
  for (const [index, audition] of rawAuditions.entries()) {
    const [row] = await db
      .insert(auditions)
      .values({
        title: audition.title,
        productionTitle: text(audition.production_title),
        productionType: text(audition.production_type) || "Feature Film",
        status: text(audition.status) || "Open",
        location: text(audition.location),
        countryCode: inferCountryCode(text(audition.location)),
        isOnline: Boolean(audition.is_online),
        auditionDate: audition.audition_date || null,
        deadline: audition.deadline || null,
        description: text(audition.description),
        requirements: text(audition.requirements),
        roles: list(audition.roles_available),
        producerName: text(audition.producer_name),
        contactEmail: text(audition.contact_email),
        contactPhone: text(audition.contact_phone),
        createdBy: index === 1 ? studio.id : admin.id,
      })
      .returning();
    insertedAuditions.push(row);
  }

  const talentFeatures = ["Apply to open auditions", "Request a featured placement", "Talent badge on your profile"];
  const studioFeatures = ["Everything in Talent", "Post auditions", "Review applicants on your calls"];
  await db.insert(plans).values([
    { code: "talent", name: "Talent", description: "For practitioners who want to be found and to apply.", amountMinor: 500000, currency: "NGN", countryCode: "NG", features: talentFeatures },
    { code: "studio", name: "Studio", description: "For producers and casting teams posting real calls.", amountMinor: 2500000, currency: "NGN", countryCode: "NG", features: studioFeatures },
    { code: "talent", name: "Talent", description: "For practitioners who want to be found and to apply.", amountMinor: 20000, currency: "GHS", countryCode: "GH", features: talentFeatures },
    { code: "studio", name: "Studio", description: "For producers and casting teams posting real calls.", amountMinor: 100000, currency: "GHS", countryCode: "GH", features: studioFeatures },
    { code: "talent", name: "Talent", description: "For practitioners who want to be found and to apply.", amountMinor: 150000, currency: "KES", countryCode: "KE", features: talentFeatures },
    { code: "studio", name: "Studio", description: "For producers and casting teams posting real calls.", amountMinor: 750000, currency: "KES", countryCode: "KE", features: studioFeatures },
    { code: "talent", name: "Talent", description: "For practitioners who want to be found and to apply.", amountMinor: 14900, currency: "ZAR", countryCode: "ZA", features: talentFeatures },
    { code: "studio", name: "Studio", description: "For producers and casting teams posting real calls.", amountMinor: 74900, currency: "ZAR", countryCode: "ZA", features: studioFeatures },
    { code: "talent", name: "Talent", description: "For practitioners who want to be found and to apply.", amountMinor: 900, currency: "USD", countryCode: null, features: talentFeatures },
    { code: "studio", name: "Studio", description: "For producers and casting teams posting real calls.", amountMinor: 4900, currency: "USD", countryCode: null, features: studioFeatures },
  ]);

  const periodEnd = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  await db.insert(subscriptions).values([
    { userId: talent.id, planCode: "talent", currency: "NGN", countryCode: "NG", status: "active", currentPeriodEnd: periodEnd },
    { userId: studio.id, planCode: "studio", currency: "NGN", countryCode: "NG", status: "active", currentPeriodEnd: periodEnd },
  ]);
  await db.insert(payments).values([
    { userId: talent.id, planCode: "talent", amountMinor: 500000, currency: "NGN", countryCode: "NG", provider: "sandbox", providerRef: "seed_talent", status: "success" },
    { userId: studio.id, planCode: "studio", amountMinor: 2500000, currency: "NGN", countryCode: "NG", provider: "sandbox", providerRef: "seed_studio", status: "success" },
  ]);

  const [rmd] = await db.select().from(practitioners).where(sql`${practitioners.fullName} = 'Richard Mofe-Damijo'`).limit(1);
  if (rmd) {
    await db.insert(ratings).values({
      practitionerId: rmd.id,
      userId: talent.id,
      professionalism: 5,
      skillLevel: 5,
      collaboration: 5,
      overall: 5,
      review: "A generous scene partner and a standard for the room.",
    });
    await db.insert(comments).values({
      targetType: "practitioner",
      targetId: rmd.id,
      userId: talent.id,
      body: "Still the calmest presence on a crowded set.",
      constructive: false,
    });
  }

  const openCall = insertedAuditions.find((audition) => audition.createdBy === studio.id);
  if (openCall) {
    await db.insert(applications).values({
      auditionId: openCall.id,
      userId: talent.id,
      note: "Chioma Okeke — reel and dates available. Happy to self-tape this week.",
    });
  }

  console.log("Seeded TheNollyWoodHub.");
  console.log("Admin  admin@thenollywoodhub.test  / HubAdmin!2026");
  console.log("Talent talent@thenollywoodhub.test / Talent!2026");
  console.log("Studio studio@thenollywoodhub.test / Studio!2026");
  console.log("Sample profile", chioma.fullName);
}

const isDirect = process.argv[1]?.includes("seed");
if (isDirect) {
  seed()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error(error);
      process.exit(1);
    });
}
