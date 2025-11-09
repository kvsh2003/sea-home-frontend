import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

// Inline translations - locales folder removed
const enTranslations: Record<string, any> = {
  app: {
    name: 'SeaHome Net',
    tagline: 'Your Dream Home in Japan',
    logoAlt: 'SeaHome Net Logo'
  },
  hero: {
    title: 'SeaHome Net:',
    titleHighlight: 'Your Gateway to',
    titleEnd: 'Dream Homes in Japan',
    subtitle: 'Experience seamless property discovery across Japan with our multilingual platform, expert guidance, and trusted real estate partners',
    searchPlaceholder: 'Search for properties, locations, or keywords...',
    forForeigners: 'For Foreigners',
    multilingual: 'Multilingual Support',
    topPartners: 'Top Partners'
  },
  header: {
    menu: {
      properties: 'Properties',
      furniture: 'Furniture',
      findAgents: 'Find Agents',
      blog: 'Blog'
    },
    auth: {
      signup: 'Sign Up',
      login: 'Login',
      myDashboard: 'My Dashboard',
      logout: 'Logout',
      agentLogin: 'Agent Login'
    },
    notifications: {
      title: 'Notifications',
      refresh: 'Refresh',
      markAllRead: 'Mark all as read',
      allMarkedRead: 'All notifications marked as read',
      markError: 'Error marking notifications as read',
      loading: 'Loading...',
      noNotifications: 'No notifications',
      viewMessage: 'View Message',
      viewRequest: 'View Request',
      showing: 'Showing {{count}} notifications',
      moreNotifications: '{{count}} more notifications'
    },
    authModal: {
      title: 'Welcome to SeaHome Net',
      subtitle: 'Your dream home in Japan',
      signupTab: 'Sign Up',
      loginTab: 'Login',
      continueWithGoogle: 'Continue with Google',
      continueWithLinkedIn: 'Continue with LinkedIn',
      orSignupEmail: 'Or sign up with email',
      orLoginEmail: 'Or login with email',
      fullName: 'Full Name',
      enterFullName: 'Please enter your full name',
      fullNamePlaceholder: 'Enter your full name',
      email: 'Email',
      enterEmail: 'Please enter your email',
      validEmail: 'Please enter a valid email',
      emailPlaceholder: 'Enter your email',
      loginEmailPlaceholder: 'Enter your email',
      password: 'Password',
      enterPassword: 'Please enter your password',
      passwordMinLength: 'Password must be at least 6 characters',
      passwordPlaceholder: 'Enter your password',
      loginPasswordPlaceholder: 'Enter your password',
      confirmPassword: 'Confirm Password',
      confirmPasswordRequired: 'Please confirm your password',
      passwordsNotMatch: 'Passwords do not match',
      confirmPasswordPlaceholder: 'Confirm your password',
      mustAgree: 'You must agree to the terms and privacy policy',
      agreement: 'I agree to the {terms} and {privacy}',
      terms: 'Terms',
      privacy: 'Privacy Policy',
      createAccount: 'Create Account',
      forgotPassword: 'Forgot Password?',
      termsOfService: 'Terms of Service',
      privacyPolicy: 'Privacy Policy',
      termsFooter: 'By continuing, you agree to our {terms} and {privacy}'
    },
    verifyEmail: {
      title: 'Verify Your Email',
      subtitle: 'Please verify your email address to complete your registration',
      emailLabel: 'Email Address',
      emailPlaceholder: 'Enter your email address',
      verified: 'Email verified successfully!'
    },
    otpPanel: {
      verifyEmail: 'Verify Email',
      enterCode: 'Enter the verification code sent to {{email}}',
      verificationCode: 'Verification Code',
      cancel: 'Cancel',
      resendCode: 'Resend Code',
      verify: 'Verify',
      placeholder: 'Enter 6-digit code',
      enterCodeRule: 'Please enter the verification code',
      sixDigitsRule: 'Code must be 6 digits',
      invalidOrExpired: 'Invalid or expired verification code',
      failedToVerify: 'Failed to verify code. Please try again',
      codeResent: 'Verification code has been resent to your email',
      failedToResend: 'Failed to resend code. Please try again',
      failedToResendLater: 'Failed to resend code. Please try again later'
    },
    userMenu: {
      dashboard: 'Dashboard',
      settings: 'Settings',
      logout: 'Logout',
      listProperty: 'List Your Property'
    },
    social: {
      facebook: 'Facebook',
      twitter: 'Twitter',
      instagram: 'Instagram',
      linkedin: 'LinkedIn',
      sharePage: 'Share this page',
      shareText: 'Check out SeaHome Net'
    },
    messages: {
      linkCopied: 'Link copied to clipboard',
      loginSuccess: 'Login successful',
      logoutSuccess: 'Logged out successfully',
      loginError: 'Login failed',
      emailVerified: 'Email verified successfully',
      googleSignup: 'Google signup coming soon',
      linkedinSignup: 'LinkedIn signup coming soon'
    }
  },
  cartPanel: {
    title: 'Shopping Cart',
    empty: 'Your cart is empty',
    continueShopping: 'Continue Shopping',
    itemTotal: 'Total: ¥{{total}}',
    subtotal: 'Subtotal ({{count}} items)',
    shipping: 'Shipping',
    free: 'Free',
    total: 'Total',
    proceedToCheckout: 'Proceed to Checkout',
    clearCart: 'Clear Cart',
    removedFromCart: '{{name}} removed from cart',
    cartIsEmpty: 'Your cart is empty',
    cartCleared: 'Cart cleared successfully'
  },
  propertyDetail: {
    loading: 'Loading property details...',
    notFound: 'Property not found',
    backToProperties: 'Back to Properties',
    retry: 'Retry',
    invalidData: 'Invalid property data',
    featured: 'Featured',
    editProperty: 'Edit Property',
    editPropertyDetails: 'Edit Property Details',
    favorite: 'Favorite',
    share: 'Share',
    initialCost: 'Initial Cost',
    rent: 'Rent',
    maintenanceFee: 'Maintenance Fee',
    keyMoney: 'Key Money',
    monthlyRent: 'Monthly Rent',
    size: 'Size',
    layout: 'Layout',
    takeAction: 'Take Action',
    quickInfo: 'Quick Info',
    applyNow: 'Apply Now',
    contactAgent: 'Contact Agent',
    requestVisit: 'Request Visit',
    removeFromFavorites: 'Remove from Favorites',
    addToFavorites: 'Add to Favorites',
    shareProperty: 'Share Property',
    pricingDetails: 'Pricing Details',
    monthlyTotal: 'Monthly Total',
    initialPayment: 'Initial Payment',
    locationMap: 'Location Map',
    propertyAddress: 'Property Address',
    viewLargerMap: 'View larger map on OpenStreetMap',
    mapCoordinatesNotAvailable: 'Map coordinates not available',
    addressNotAvailable: 'Location: Not specified',
    pricingDetailsTitle: 'Pricing Details',
    propertyTitle: 'Property Title',
    propertyType: 'Property Type',
    rentDescription: 'Rent Description',
    initialCostDescription: 'Initial Cost Description',
    noAdditionalRentItems: 'No additional rent items',
    noAdditionalInitialCostItems: 'No additional initial cost items',
    propertyDetails: 'Property Details',
    layoutLabel: 'Layout',
    bedrooms: 'Bedrooms',
    areaSqm: 'Area (sqm)',
    availableFrom: 'Available From',
    availableTo: 'Available To',
    openEnded: 'Open-ended',
    propertyAddressLabel: 'Property Address',
    visaType: 'Visa Type',
    roomNumbers: 'Room Numbers',
    propertyAgentDetails: 'Property Agent Details',
    agentName: 'Agent Name',
    contactEmail: 'Contact Email',
    googleMapsUrl: 'Google Maps URL',
    viewOnGoogleMaps: 'View on Google Maps',
    notProvided: 'Not provided',
    notSpecified: 'Not specified',
    additionalDetails: 'Additional Details',
    noAdditionalDetails: 'No additional details provided for this property.',
    nearbyStations: 'Nearby Stations',
    trainStation: 'Train Station',
    kilometers: 'kilometers',
    minutes: 'minutes',
    distance: 'Distance',
    walkingTime: 'Walking Time',
    additionalInformation: 'Additional Information',
    propertyId: 'Property ID',
    listedDate: 'Listed Date',
    lastUpdated: 'Last Updated',
    company: 'Company',
    keyFeatures: 'Key Features',
    amenities: 'Amenities',
    rentBreakdown: 'Rent Breakdown',
    monthlyRentItems: 'Monthly Rent Items',
    initialCostItems: 'Initial Cost Items',
    noImagesAvailable: 'No images available',
    statusActive: 'ACTIVE',
    statusRejected: 'REJECTED',
    statusUnknown: 'UNKNOWN',
    property: 'Property',
    locationTbd: 'Location TBD',
    propertyInformation: 'Property Information',
    contactModal: {
      successMessage: 'Contact request sent successfully'
    },
    visitRequestModal: {
      loginRequired: 'Please login to request a visit',
      seahomeEmailRequired: 'Please use a SeaHome Net email to request a visit',
      seahomeEmailWarning: 'This feature is only available for SeaHome Net email users',
      successMessage: 'Visit request submitted successfully'
    },
    editModal: {
      favoriteRemoved: 'Removed from favorites',
      favoriteAdded: 'Added to favorites',
      linkCopied: 'Property link copied to clipboard'
    }
  },
  additionalDetails: 'Additional Details',
  noAdditionalDetails: 'No additional details provided for this property.',
  nearbyStations: 'Nearby Stations',
  distance: 'Distance',
  walkingTime: 'Walking Time',
  kilometers: 'kilometers',
  minutes: 'minutes',
  blog: {
    title: 'SeaHome Net Blog',
    subtitle: 'Expert insights, guides, and tips for living in Japan',
    searchPlaceholder: 'Search articles, topics, or keywords...',
    allCategories: 'All Categories',
    rentalGuide: 'Rental Guide',
    studentHousing: 'Student Housing',
    legalGuide: 'Legal Guide',
    locationGuide: 'Location Guide',
    lifestyle: 'Lifestyle',
    utilities: 'Utilities',
    featuredArticles: 'Featured Articles',
    featured: 'Featured',
    latestArticles: 'Latest Articles',
    views: 'views',
    likes: 'likes',
    comments: 'comments',
    minRead: 'min read',
    min: 'min',
    noFeaturedArticles: 'No Featured Articles',
    checkBackLater: 'Check back later for featured content.',
    loadingArticles: 'Loading Articles...',
    pleaseWait: 'Please wait while we fetch the latest content.',
    noArticlesYet: 'No Articles Yet',
    workingOnContent: 'We\'re working on creating amazing content for you. Check back soon!',
    subscribeForUpdates: 'Subscribe for Updates',
    paginationArticles: 'articles',
    paginationOf: 'of',
    readMore: 'Read More',
    posts: {
      by: 'By'
    },
    noPosts: 'No blog posts available'
  },
  home: {
    searching: 'Searching...',
    noPropertiesFound: 'No properties found',
    contactUs: 'Contact Us',
    untitledProperty: 'Untitled Property',
    locationTbd: 'Location TBD',
    layoutTbd: 'Layout TBD',
    cancel: 'Cancel',
    sendMessage: 'Send Message',
    yourMessageSent: 'Your message has been sent! We will contact you soon.',
    requestSent: 'Your property request has been sent to our team! We will contact you within 24 hours with matching properties.',
    requestFailed: 'Request failed. Please try again or contact support.',
    failedToLoadProperties: 'Failed to load properties',
    failedToLoadPrefectures: 'Failed to load prefectures. Please refresh the page.',
    failedToLoadCities: 'Failed to load cities/wards. Please refresh the page.',
    failedToLoadStations: 'Failed to load stations. Please try again.',
    invalidStationData: 'Invalid station data detected. Please refresh the page.',
    pleaseFillRequiredFields: 'Please fill in the required fields: {{fields}}',
    requestFailedConnection: 'Request failed. Please check your connection and try again.'
  },
  requestPanel: {
    title: 'Submit Your Property Request',
    subtitle: 'Tell us what you\'re looking for and we\'ll find the perfect home for you',
    yourName: 'Your Name',
    yourEmail: 'Your Email',
    rentBudget: 'Rent Budget',
    initialCost: 'Initial Cost',
    residents: 'Residents',
    numberOfPersons: 'Number of Persons',
    childrenUnder10: 'Children Under 10',
    moveInDate: 'Move-in Date',
    layout: 'Layout',
    japaneseLevel: 'Japanese Level',
    visaType: 'Visa Type',
    prefecture: 'Prefecture',
    additionalNotes: 'Additional Notes',
    countryCode: 'Country Code',
    phoneNumber: 'Phone Number',
    whatsAppAvailable: 'WhatsApp Available',
    nearestStationsIn: 'Nearest stations in {{city}}',
    loadingStations: 'Loading stations...',
    searchStations: 'Search stations...',
    noStationsFoundForSearch: 'No stations found matching "{{query}}"',
    otherStation: 'Other Station',
    add: 'Add',
    cancel: 'Cancel',
    selectedStations: 'Selected Stations ({{count}})',
    noStationsFound: 'No stations found',
    tryDifferentCity: 'Try a different city',
    submitButton: 'Submit Request',
    loginToRequest: 'Login to Submit Request',
    residentsOptions: {
      alone: 'Alone',
      family: 'Family',
      friends: 'Friends',
      couple: 'Couple'
    },
    childrenOptions: {
      yes: 'Yes',
      no: 'No'
    },
    japaneseLevelOptions: {
      none: 'None',
      basic: 'Basic',
      conversational: 'Conversational',
      fluent: 'Fluent',
      native: 'Native'
    },
    whatsAppOptions: {
      yes: 'Yes',
      no: 'No'
    }
  },
  featuredProperties: {
    title: 'Featured Properties',
    subtitle: 'Discover our handpicked selection of premium properties',
    searchButton: 'Search Properties',
    loading: 'Loading properties...',
    noProperties: 'No properties found'
  },
  formOptions: {
    rentBudget: {
      below30000: 'Below ¥30,000',
      '30000to40000': '¥30,000 - ¥40,000',
      '40000to50000': '¥40,000 - ¥50,000',
      '50000to60000': '¥50,000 - ¥60,000',
      '60000to70000': '¥60,000 - ¥70,000',
      '70000to80000': '¥70,000 - ¥80,000',
      '80000to100000': '¥80,000 - ¥100,000',
      '100000to120000': '¥100,000 - ¥120,000',
      '120000to150000': '¥120,000 - ¥150,000',
      above150000: 'Above ¥150,000'
    },
    initialCost: {
      below100000: 'Below ¥100,000',
      '100000to150000': '¥100,000 - ¥150,000',
      '150000to200000': '¥150,000 - ¥200,000',
      '200000to250000': '¥200,000 - ¥250,000',
      '250000to300000': '¥250,000 - ¥300,000',
      '300000to400000': '¥300,000 - ¥400,000',
      '400000to500000': '¥400,000 - ¥500,000',
      above500000: 'Above ¥500,000'
    },
    layouts: {
      '1R': '1R',
      '1K': '1K',
      '1DK': '1DK',
      '1LDK': '1LDK',
      '2K': '2K',
      '2DK': '2DK',
      '2LDK': '2LDK',
      '3K': '3K',
      '3LDK': '3LDK'
    },
    bedrooms: {
      '1': '1 Bedroom',
      '2': '2 Bedrooms',
      '3': '3 Bedrooms',
      '4': '4 Bedrooms',
      '5': '5+ Bedrooms'
    },
    propertyTypes: {
      apartment: 'Apartment',
      house: 'House',
      condo: 'Condo',
      villa: 'Villa',
      studio: 'Studio',
      penthouse: 'Penthouse'
    },
    priceRanges: {
      '0': 'Any',
      '50000': '¥50,000+',
      '100000': '¥100,000+',
      '150000': '¥150,000+',
      '200000': '¥200,000+',
      '300000': '¥300,000+',
      '500000': 'Up to ¥500,000',
      '1000000': 'Up to ¥1,000,000',
      '2000000': 'Up to ¥2,000,000'
    },
    floorLevels: {
      ground: 'Ground Floor',
      low: 'Low Floor',
      mid: 'Mid Floor',
      high: 'High Floor',
      penthouse: 'Penthouse'
    },
    parking: {
      available: 'Available',
      notAvailable: 'Not Available'
    },
    furnishing: {
      furnished: 'Furnished',
      semiFurnished: 'Semi-Furnished',
      unfurnished: 'Unfurnished'
    },
    petPolicy: {
      allowed: 'Allowed',
      catsOnly: 'Cats Only',
      dogsOnly: 'Dogs Only',
      notAllowed: 'Not Allowed'
    },
    amenities: {
      essential: 'Essential',
      airConditioning: 'Air Conditioning',
      heating: 'Heating',
      wifi: 'WiFi',
      balcony: 'Balcony',
      elevator: 'Elevator',
      securitySystem: 'Security System',
      kitchenAppliances: 'Kitchen Appliances',
      refrigerator: 'Refrigerator',
      microwave: 'Microwave',
      dishwasher: 'Dishwasher',
      oven: 'Oven',
      washingMachine: 'Washing Machine',
      dryer: 'Dryer',
      luxuryFeatures: 'Luxury Features',
      pool: 'Pool',
      gym: 'Gym',
      sauna: 'Sauna',
      garden: 'Garden',
      concierge: 'Concierge',
      doorman: 'Doorman'
    },
    visaTypes: {
      all: 'All',
      student: 'Student',
      work: 'Work',
      tourist: 'Tourist',
      spouse: 'Spouse',
      permanent: 'Permanent',
      japanese: 'Japanese'
    },
    distanceToStation: {
      '0to5': '0-5 km',
      '5to10': '5-10 km',
      '10to15': '10-15 km',
      '15to20': '15-20 km',
      '20plus': '20+ km'
    },
    buildingAge: {
      '0to5': '0-5 years',
      '5to10': '5-10 years',
      '10to20': '10-20 years',
      '20to30': '20-30 years',
      '30plus': '30+ years'
    },
    viewType: {
      city: 'City View',
      ocean: 'Ocean View',
      mountain: 'Mountain View',
      garden: 'Garden View',
      park: 'Park View'
    }
  },
  placeholders: {
    selectMoveInDate: 'Select move-in date',
    selectLayout: 'Select layout',
    selectJapaneseLevel: 'Select Japanese level',
    selectVisaType: 'Select visa type',
    selectPrefecture: 'Select prefecture',
    cityWard: 'City / Ward',
    selectCityOrWard: 'Select city or ward',
    selectNumberOfPersons: 'Select number of persons',
    doYouHaveChildrenUnder10: 'Do you have children under 10?',
    additionalRequirements: 'Additional requirements or notes',
    enterYourPhoneNumber: 'Enter your phone number',
    isWhatsAppAvailable: 'Is WhatsApp available?',
    typeStationName: 'Type station name',
    enterYourName: 'Enter your name',
    enterYourEmail: 'Enter your email',
    searchByKeyword: 'Search by keywords',
    propertyType: 'Property Type',
    prefecture: 'Prefecture',
    minPrice: 'Min Price',
    maxPrice: 'Max Price',
    minArea: 'Min Area',
    maxArea: 'Max Area',
    bedrooms: 'Bedrooms',
    floorLevel: 'Floor Level',
    parking: 'Parking',
    furnishing: 'Furnishing',
    petPolicy: 'Pet Policy',
    visaTypes: 'Visa Types',
    distanceToStation: 'Distance to Station',
    buildingAge: 'Building Age',
    viewType: 'View Type'
  },
  units: {
    sqm: 'sqm'
  },
  common: {
    clearAll: 'Clear All',
    loading: 'Loading...',
    noDataAvailable: 'No data available',
    loadingPrefectures: 'Loading prefectures...',
    noPrefecturesAvailable: 'No prefectures available',
    loadingCities: 'Loading cities...',
    noCitiesAvailable: 'No cities available',
    noCitiesFoundForPrefecture: 'No cities found for this prefecture'
  },
  furniture: {
    title: 'Furniture',
    subtitle: 'Discover premium furniture for your home',
    loading: 'Loading furniture...',
    new: 'New',
    featured: 'Featured',
    bestSeller: 'Best Seller',
    viewDetails: 'View Details',
    viewAll: 'View All Furniture',
    categories: {
      beds: 'BEDS',
      tables: 'TABLES',
      chairs: 'CHAIRS',
      sofas: 'SOFAS',
      storage: 'STORAGE',
      lighting: 'LIGHTING',
      decor: 'DECOR'
    }
  },
  services: {
    title: 'Our Services',
    subtitle: 'Comprehensive real estate solutions for all your needs',
    buy: {
      badge: 'Buy',
      title: 'Buy a Home',
      description: 'Find your dream home with our expert guidance and extensive property listings.',
      button: 'Buy Now'
    },
    rent: {
      badge: 'Rent',
      title: 'Rent a Home',
      description: 'Discover rental properties that match your lifestyle and budget.',
      button: 'Rent Now'
    },
    manage: {
      badge: 'Manage',
      title: 'Manage Property',
      description: 'Professional property management services to maximize your investment.',
      button: 'Learn More'
    }
  },
  agents: {
    title: 'Meet Our Real Estate Agents',
    subtitle: 'Our experienced agents are here to help you find your perfect property',
    viewProfile: 'View Profile',
    kurosawaShiiho: {
      title: 'Senior Real Estate Agent, SeaHome Realty',
      description: 'Experienced agent specializing in luxury properties and international clients.'
    },
    sahanAbeysinghe: {
      title: 'Real Estate Specialist, SeaHome Realty',
      description: 'Expert in helping international clients find the perfect property in Japan.',
      fullBio: 'Sahan Abeysinghe specializes in international relocation and multilingual support.'
    },
    kimuraYasushi: {
      title: 'Investment Property Expert, SeaHome Realty',
      description: 'Specializes in investment properties and real estate portfolio management.',
      fullBio: 'Kimura Yasushi has a proven track record in investment property sales.'
    },
    nakayamaYuuki: {
      title: 'Luxury Property Specialist, SeaHome Realty',
      description: 'Dedicated to finding premium properties for discerning clients.'
    }
  },
  testimonials: {
    title: 'What Our Clients Say',
    subtitle: 'Read testimonials from our satisfied clients',
    noTestimonials: 'No testimonials available'
  },
  apartmentLayouts: {
    title: 'Apartment Layouts',
    subtitle: 'Understanding Japanese apartment layouts',
    japanStandard: 'Japan Standard',
    layouts: {
      '1R': {
        label: '1R',
        desc: 'A single room with combined living and sleeping space, typically with a small kitchen area.'
      },
      '1K': {
        label: '1K',
        desc: 'One room plus a separate kitchen. The kitchen is separated from the living/sleeping area.'
      },
      '1DK': {
        label: '1DK',
        desc: 'One room plus a dining kitchen. The DK area is larger and can be used for dining.'
      },
      '1LDK': {
        label: '1LDK',
        desc: 'One bedroom plus living, dining, and kitchen. Ideal for couples or small families.'
      },
      '2K': {
        label: '2K',
        desc: 'Two rooms plus a separate kitchen. Suitable for roommates or small families.'
      },
      '2DK': {
        label: '2DK',
        desc: 'Two rooms plus a dining kitchen. More space for dining and living.'
      },
      '2LDK': {
        label: '2LDK',
        desc: 'Two bedrooms plus living, dining, and kitchen. Comfortable for small families.'
      },
      '3K': {
        label: '3K',
        desc: 'Three rooms plus a separate kitchen. Great for families with children.'
      },
      '3DK': {
        label: '3DK',
        desc: 'Three rooms plus a dining kitchen. Spacious layout for families.'
      },
      '3LDK': {
        label: '3LDK',
        desc: 'Three bedrooms plus living, dining, and kitchen. Ideal for larger families.'
      },
      '4LDK': {
        label: '4LDK',
        desc: 'Four bedrooms plus living, dining, and kitchen. Perfect for large families.'
      },
      '5KPlus': {
        label: '5K+',
        desc: 'Five or more rooms plus kitchen. Luxury apartments with multiple bedrooms.'
      }
    }
  },
  faq: {
    title: 'Frequently Asked Questions',
    subtitle: 'Find answers to common questions about our services',
    questions: {
      search: {
        q: 'How do I search for properties?',
        a: 'You can search for properties using our search bar at the top of the page. Filter by location, price, size, and other criteria to find your perfect home.'
      },
      documents: {
        q: 'What documents do I need to rent a property?',
        a: 'Typically, you will need identification documents, proof of income, employment certificate, and a guarantor. Our agents will guide you through the specific requirements.'
      },
      fees: {
        q: 'What fees are involved in renting a property?',
        a: 'Common fees include security deposit, key money, agent fee, and insurance. The exact amounts vary by property and landlord. Our agents will provide a detailed breakdown.'
      },
      viewings: {
        q: 'Can I arrange property viewings?',
        a: 'Yes! Contact our agents to schedule property viewings. We can arrange viewings at your convenience, including weekends and evenings.'
      },
      support: {
        q: 'Do you provide support in multiple languages?',
        a: 'Yes, we offer multilingual support including English and Japanese. Our international agents are fluent in multiple languages to assist you.'
      }
    }
  },
  cta: {
    title: 'Ready to Find Your Dream Home?',
    subtitle: 'Start your property search today or get in touch with our expert agents',
    browseButton: 'Browse Properties',
    contactButton: 'Contact Us'
  },
  footer: {
    companyName: 'Seahomenet',
    companyDescription: 'Your trusted partner in finding your dream home in Japan. We provide comprehensive real estate services with multilingual support.',
    followUs: 'Follow us on social media',
    quickLinks: 'Quick Links',
    properties: 'Properties',
    home: 'Home',
    contactUs: 'Contact Us',
    blog: 'Blog',
    findAgent: 'Find Agent',
    furniture: 'Furniture',
    contactInfo: 'Contact Info',
    phoneNumber: 'Phone Number',
    emailAddress: 'Email Address',
    officeAddress: 'Office Address',
    officeAddressText: '〒237-0064 神奈川県横須賀市追浜町2-6 1F',
    newsletterTitle: 'Subscribe to Our Newsletter',
    emailPlaceholder: 'Enter your email',
    subscribeButton: 'Subscribe',
    copyright: '© {{year}} SeaHome Net. All rights reserved.',
    privacyPolicy: 'Privacy Policy',
    termsOfService: 'Terms of Service',
    madeWithLove: 'Made with ❤️',
    poweredBy: 'Powered by',
    poweredByCompany: 'Kaishi Innovations.com'
  },
  applicationForm: {
    typeOfInsurance: 'Type of Insurance',
    selectInsuranceType: 'Select insurance type',
    pleaseSelectInsuranceType: 'Please select your insurance type',
    specifyInsuranceType: 'Specify Insurance Type',
    enterInsuranceType: 'Enter your insurance type',
    insuranceTypes: {
      shakaiHoken: '社会保険 (Shakai Hoken) – Social Insurance',
      kenkoHoken: '健康保険 (Kenko Hoken) – Health Insurance',
      koseiNenkinHoken: '厚生年金保険 (Kosei Nenkin Hoken) – Welfare Pension Insurance',
      koyoHoken: '雇用保険 (Koyo Hoken) – Employment Insurance',
      rosaiHoken: '労災保険 (Rōsai Hoken) – Workers\' Accident Compensation Insurance',
      kokuminHoken: '国民保険 (Kokumin Hoken) – National Insurance',
      other: 'Other'
    }
  },
  furnitureVendorDashboard: {
    header: {
      title: 'SeaHome Net',
      subtitleAdmin: 'Admin - Furniture Management',
      subtitleVendor: 'Furniture Vendor Dashboard',
      goBack: 'Go Back',
      goBackHome: 'Go Back Home',
      user: 'User',
      profileSettings: 'Profile Settings',
      accountSettings: 'Account Settings',
      logout: 'Logout'
    },
    auth: {
      required: 'Authentication Required',
      message: 'You need to be logged in as a furniture vendor or admin to access this dashboard.',
      forUser: 'For Kimura Yasushi:',
      instructions: 'Since you have the "furniture_vendor" role, you need to login through the regular login system:',
      step1: 'Go to the main login page',
      step2: 'Login with your email: ykimura@seahome.jp',
      step3: 'You will be automatically redirected to this dashboard',
      goToMainLogin: 'Go to Main Login',
      availableTokens: 'Available Authentication Tokens:',
      vendorToken: 'Vendor Token:',
      adminToken: 'Admin Token:',
      userToken: 'User Token:',
      found: '✅ Found',
      notFound: '❌ Not found',
      mainLogin: 'Main Login',
      furnitureVendorLogin: 'Furniture Vendor Login'
    },
    sidebar: {
      addNewFurniture: 'Add New Furniture',
      dashboardOverview: 'Dashboard Overview',
      productManagement: 'Product Management',
      categoryManagement: 'Category Management',
      orderManagement: 'Order Management',
      customerManagement: 'Customer Management',
      inventoryManagement: 'Inventory Management',
      paymentFinance: 'Payment & Finance',
      deliveryManagement: 'Delivery Management',
      promotionsDiscounts: 'Promotions & Discounts',
      analytics: 'Analytics',
      settings: 'Settings'
    },
    dashboard: {
      totalSales: 'Total Sales',
      totalOrders: 'Total Orders',
      totalCustomers: 'Total Customers',
      totalProducts: 'Total Products',
      monthlyRevenue: 'Monthly Revenue',
      revenueChart: 'Revenue chart will be displayed here',
      lowStockAlerts: 'Low Stock Alerts',
      noLowStockAlerts: 'No low stock alerts',
      allProductsSufficient: 'All products have sufficient stock levels.',
      alert: '{{product}}: {{currentStock}} remaining (min: {{minStock}})',
      recentFurniture: 'Recent Furniture',
      viewAll: 'View All'
    },
    products: {
      title: 'Product Management',
      addNewProduct: 'Add New Product',
      product: 'Product',
      category: 'Category',
      price: 'Price',
      stock: 'Stock',
      status: 'Status',
      rating: 'Rating',
      actions: 'Actions',
      viewDetails: 'View Details',
      edit: 'Edit',
      delete: 'Delete',
      statusActive: 'ACTIVE',
      statusInactive: 'INACTIVE',
      statusOutOfStock: 'OUT OF STOCK',
      statusDiscontinued: 'DISCONTINUED',
      showingItems: '{{range0}}-{{range1}} of {{total}} items'
    },
    categories: {
      title: 'Category Management',
      addCategory: 'Add Category',
      name: 'Name',
      subcategories: 'Subcategories',
      actions: 'Actions',
      edit: 'Edit',
      delete: 'Delete',
      none: 'None',
      noCategories: 'No categories found. Start by adding your first category.',
      editCategory: 'Edit Category',
      addCategoryTitle: 'Add Category',
      categoryName: 'Category Name',
      enterCategoryName: 'Enter category name (e.g., Sofas, Tables, Chairs)',
      enterCategoryNamePlaceholder: 'Enter category name',
      subcategoriesHelp: 'Enter subcategories separated by commas (e.g., Sectional, Loveseat, Recliner)',
      subcategoriesPlaceholder: 'Enter subcategories separated by commas',
      cancel: 'Cancel',
      updateCategory: 'Update Category',
      createCategory: 'Create Category',
      deleteCategory: 'Delete Category',
      deleteConfirm: 'Are you sure you want to delete "{{name}}"? This action cannot be undone.',
      deleteButton: 'Delete',
      categoryUpdated: 'Category updated successfully',
      categoryCreated: 'Category created successfully',
      categoryDeleted: 'Category deleted successfully',
      failedToSave: 'Failed to save category',
      failedToDelete: 'Failed to delete category',
      categoryNameMinLength: 'Category name must be at least 2 characters'
    },
    orders: {
      title: 'Order Management',
      allOrders: 'All Orders',
      pending: 'Pending',
      shipped: 'Shipped',
      delivered: 'Delivered',
      cancelled: 'Cancelled',
      orderId: 'Order ID',
      customer: 'Customer',
      products: 'Products',
      total: 'Total',
      status: 'Status',
      date: 'Date',
      actions: 'Actions',
      view: 'View',
      update: 'Update',
      print: 'Print',
      noOrders: 'No orders found. Orders will appear here once customers start purchasing your products.',
      statusPending: 'PENDING',
      statusShipped: 'SHIPPED',
      statusDelivered: 'DELIVERED',
      statusCancelled: 'CANCELLED'
    },
    customers: {
      title: 'Customer Management',
      sendNewsletter: 'Send Newsletter',
      name: 'Name',
      email: 'Email',
      phone: 'Phone',
      totalOrders: 'Total Orders',
      totalSpent: 'Total Spent',
      lastOrder: 'Last Order',
      status: 'Status',
      actions: 'Actions',
      view: 'View',
      emailAction: 'Email',
      call: 'Call',
      noCustomers: 'No customers found. Customer data will appear here once they start purchasing your products.',
      statusActive: 'ACTIVE',
      statusInactive: 'INACTIVE'
    },
    inventory: {
      title: 'Inventory Management',
      addSupplier: 'Add Supplier',
      product: 'Product',
      currentStock: 'Current Stock',
      minStock: 'Min Stock',
      maxStock: 'Max Stock',
      supplier: 'Supplier',
      lastRestock: 'Last Restock',
      nextRestock: 'Next Restock',
      actions: 'Actions',
      edit: 'Edit',
      restock: 'Restock',
      noInventory: 'No inventory data found. Inventory tracking will be available once you add products.'
    },
    payments: {
      title: 'Payment & Finance',
      daily: 'Daily',
      weekly: 'Weekly',
      monthly: 'Monthly',
      paymentId: 'Payment ID',
      orderId: 'Order ID',
      amount: 'Amount',
      method: 'Method',
      status: 'Status',
      date: 'Date',
      actions: 'Actions',
      view: 'View',
      download: 'Download',
      paid: 'PAID',
      pending: 'PENDING',
      failed: 'FAILED',
      noPayments: 'No payment records found. Payment data will appear here once customers make purchases.',
      statusPaid: 'PAID',
      statusPending: 'PENDING',
      statusFailed: 'FAILED'
    },
    delivery: {
      title: 'Delivery Management',
      trackDelivery: 'Track Delivery',
      deliveryId: 'Delivery ID',
      orderId: 'Order ID',
      customer: 'Customer',
      address: 'Address',
      status: 'Status',
      tracking: 'Tracking',
      partner: 'Partner',
      actions: 'Actions',
      track: 'Track',
      update: 'Update',
      shipped: 'SHIPPED',
      delivered: 'DELIVERED',
      pending: 'PENDING',
      noDeliveries: 'No delivery records found. Delivery tracking will be available once orders are placed.',
      statusShipped: 'SHIPPED',
      statusDelivered: 'DELIVERED',
      statusPending: 'PENDING'
    },
    promotions: {
      title: 'Promotions & Discounts',
      createPromotion: 'Create Promotion',
      name: 'Name',
      type: 'Type',
      value: 'Value',
      startDate: 'Start Date',
      endDate: 'End Date',
      status: 'Status',
      actions: 'Actions',
      edit: 'Edit',
      delete: 'Delete',
      active: 'ACTIVE',
      inactive: 'INACTIVE',
      noPromotions: 'No promotions found. Create your first promotion to attract more customers.',
      statusActive: 'ACTIVE',
      statusInactive: 'INACTIVE'
    },
    analytics: {
      mostViewedProducts: 'Most Viewed Products',
      mostSoldProducts: 'Most Sold Products',
      revenueTrends: 'Revenue Trends',
      revenueTrendsChart: 'Revenue trends chart will be displayed here'
    },
    settings: {
      title: 'Settings',
      saveSettings: 'Save Settings',
      websiteTheme: 'Website Theme',
      light: 'Light',
      dark: 'Dark',
      primaryColor: 'Primary Color',
      notifications: 'Notifications',
      emailNotifications: 'Email notifications',
      smsNotifications: 'SMS notifications',
      pushNotifications: 'Push notifications'
    },
    furnitureModal: {
      editFurniture: 'Edit Furniture',
      addNewFurniture: 'Add New Furniture',
      productName: 'Product Name',
      enterProductName: 'Enter product name',
      enterProductNamePlaceholder: 'Enter product name',
      pleaseEnterProductName: 'Please enter product name',
      category: 'Category',
      selectCategory: 'Select category',
      selectCategoryPlaceholder: 'Select category',
      pleaseSelectCategory: 'Please select category',
      description: 'Description',
      enterDescription: 'Enter product description',
      enterDescriptionPlaceholder: 'Enter product description',
      pleaseEnterDescription: 'Please enter description',
      price: 'Price (¥)',
      pleaseEnterPrice: 'Please enter price',
      brand: 'Brand',
      enterBrandName: 'Enter brand name',
      enterBrandNamePlaceholder: 'Enter brand name',
      stockQuantity: 'Stock Quantity',
      pleaseEnterStockQuantity: 'Please enter stock quantity',
      sku: 'SKU',
      enterSkuCode: 'Enter SKU code',
      enterSkuCodePlaceholder: 'Enter SKU code',
      materials: 'Materials',
      selectMaterials: 'Select materials',
      selectMaterialsPlaceholder: 'Select materials',
      pleaseSelectMaterials: 'Please select materials',
      colors: 'Colors',
      selectColors: 'Select colors',
      selectColorsPlaceholder: 'Select colors',
      pleaseSelectColors: 'Please select colors',
      dimensions: {
        length: 'Length (Optional)',
        width: 'Width (Optional)',
        height: 'Height (Optional)',
        unit: 'Unit (Optional)',
        unitPlaceholder: 'Unit'
      },
      warranty: {
        duration: 'Warranty Duration (months)',
        required: 'Required',
        terms: 'Warranty Terms',
        enterWarrantyTerms: 'Enter warranty terms',
        enterWarrantyTermsPlaceholder: 'Enter warranty terms',
        pleaseEnterWarrantyTerms: 'Please enter warranty terms'
      },
      shipping: {
        deliveryTime: 'Delivery Time',
        defaultDeliveryTime: '3-5 business days',
        weight: 'Shipping Weight (kg) (Optional)',
        cost: 'Shipping Cost (¥) (Optional)'
      },
      weight: 'Weight (kg) (Optional)',
      tags: 'Tags',
      addTags: 'Add tags',
      addTagsPlaceholder: 'Add tags',
      features: 'Features',
      addFeatures: 'Add features',
      addFeaturesPlaceholder: 'Add features',
      productImages: 'Product Images (Optional)',
      upload: 'Upload',
      cancel: 'Cancel',
      createFurniture: 'Create Furniture',
      updateFurniture: 'Update Furniture',
      creating: 'Creating...',
      updating: 'Updating...',
      onlyImageFiles: 'You can only upload image files!',
      imageTooLarge: 'Image must be smaller than 5MB!',
      uploadedSuccessfully: '{{name}} uploaded successfully',
      uploadFailed: '{{name}} upload failed',
      furnitureCreated: 'Furniture created successfully',
      furnitureUpdated: 'Furniture updated successfully',
      furnitureDeleted: 'Furniture deleted successfully',
      failedToSave: 'Failed to save furniture. Please try again.',
      failedToDelete: 'Failed to delete furniture',
      failedToLoad: 'Failed to load dashboard data',
      sessionExpired: 'Your session has expired. Please log in again.',
      invalidToken: 'Invalid or expired token',
      uploadErrorGeneral: 'Upload failed',
      uploadResponseInvalid: 'Upload response invalid'
    },
    messages: {
      pleaseLogin: 'Please log in as a furniture vendor or admin to access this dashboard.',
      creatingFurniture: 'Creating furniture...'
    }
  }
};

const jaTranslations: Record<string, any> = {
  app: {
    name: 'SeaHome Net',
    tagline: '日本での理想の住まい',
    logoAlt: 'SeaHome Netロゴ'
  },
  hero: {
    title: 'SeaHome Net:',
    titleHighlight: 'あなたの理想の住まいへの',
    titleEnd: 'ゲートウェイ',
    subtitle: '多言語プラットフォーム、専門家のガイダンス、信頼できる不動産パートナーと共に、日本全国でシームレスな物件発見を体験してください',
    searchPlaceholder: '物件、場所、キーワードを検索...',
    forForeigners: '外国人向け',
    multilingual: '多言語サポート',
    topPartners: 'トップパートナー'
  },
  header: {
    menu: {
      properties: '物件',
      furniture: '家具',
      findAgents: 'エージェントを探す',
      blog: 'ブログ'
    },
    auth: {
      signup: '新規登録',
      login: 'ログイン',
      myDashboard: 'マイダッシュボード',
      logout: 'ログアウト',
      agentLogin: 'エージェントログイン'
    },
    notifications: {
      title: '通知',
      refresh: '更新',
      markAllRead: 'すべて既読にする',
      allMarkedRead: 'すべての通知を既読にしました',
      markError: '通知の既読化に失敗しました',
      loading: '読み込み中...',
      noNotifications: '通知なし',
      viewMessage: 'メッセージを表示',
      viewRequest: 'リクエストを表示',
      showing: '{{count}}件の通知を表示中',
      moreNotifications: 'あと{{count}}件の通知'
    },
    authModal: {
      title: 'SeaHome Netへようこそ',
      subtitle: '日本での理想の住まい',
      signupTab: '新規登録',
      loginTab: 'ログイン',
      continueWithGoogle: 'Googleで続ける',
      continueWithLinkedIn: 'LinkedInで続ける',
      orSignupEmail: 'またはメールで登録',
      orLoginEmail: 'またはメールでログイン',
      fullName: '氏名',
      enterFullName: '氏名を入力してください',
      fullNamePlaceholder: '氏名を入力',
      email: 'メールアドレス',
      enterEmail: 'メールアドレスを入力してください',
      validEmail: '有効なメールアドレスを入力してください',
      emailPlaceholder: 'メールアドレスを入力',
      loginEmailPlaceholder: 'メールアドレスを入力',
      password: 'パスワード',
      enterPassword: 'パスワードを入力してください',
      passwordMinLength: 'パスワードは6文字以上である必要があります',
      passwordPlaceholder: 'パスワードを入力',
      loginPasswordPlaceholder: 'パスワードを入力',
      confirmPassword: 'パスワード確認',
      confirmPasswordRequired: 'パスワードを確認してください',
      passwordsNotMatch: 'パスワードが一致しません',
      confirmPasswordPlaceholder: 'パスワードを確認',
      mustAgree: '利用規約とプライバシーポリシーに同意する必要があります',
      agreement: '{terms}と{privacy}に同意します',
      terms: '利用規約',
      privacy: 'プライバシーポリシー',
      createAccount: 'アカウントを作成',
      forgotPassword: 'パスワードをお忘れですか？',
      termsOfService: '利用規約',
      privacyPolicy: 'プライバシーポリシー',
      termsFooter: '続行することで、{terms}と{privacy}に同意したことになります'
    },
    verifyEmail: {
      title: 'メールアドレスを確認',
      subtitle: '登録を完了するには、メールアドレスを確認してください',
      emailLabel: 'メールアドレス',
      emailPlaceholder: 'メールアドレスを入力',
      verified: 'メールアドレスの確認が完了しました！'
    },
    otpPanel: {
      verifyEmail: 'メールアドレスを確認',
      enterCode: '{{email}}に送信された確認コードを入力してください',
      verificationCode: '確認コード',
      cancel: 'キャンセル',
      resendCode: 'コードを再送信',
      verify: '確認',
      placeholder: '6桁のコードを入力',
      enterCodeRule: '確認コードを入力してください',
      sixDigitsRule: 'コードは6桁である必要があります',
      invalidOrExpired: '無効または期限切れの確認コードです',
      failedToVerify: 'コードの確認に失敗しました。もう一度お試しください',
      codeResent: '確認コードをメールに再送信しました',
      failedToResend: 'コードの再送信に失敗しました。もう一度お試しください',
      failedToResendLater: 'コードの再送信に失敗しました。後でもう一度お試しください'
    },
    userMenu: {
      dashboard: 'ダッシュボード',
      settings: '設定',
      logout: 'ログアウト',
      listProperty: '物件を掲載'
    },
    social: {
      facebook: 'Facebook',
      twitter: 'Twitter',
      instagram: 'Instagram',
      linkedin: 'LinkedIn',
      sharePage: 'このページを共有',
      shareText: 'SeaHome Netをチェックしてください'
    },
    messages: {
      linkCopied: 'リンクがクリップボードにコピーされました',
      loginSuccess: 'ログインに成功しました',
      logoutSuccess: 'ログアウトしました',
      loginError: 'ログインに失敗しました',
      emailVerified: 'メールアドレスが確認されました',
      googleSignup: 'Google登録は近日公開予定です',
      linkedinSignup: 'LinkedIn登録は近日公開予定です'
    }
  },
  cartPanel: {
    title: 'ショッピングカート',
    empty: 'カートは空です',
    continueShopping: 'ショッピングを続ける',
    itemTotal: '合計: ¥{{total}}',
    subtotal: '小計 ({{count}}点)',
    shipping: '配送料',
    free: '無料',
    total: '合計',
    proceedToCheckout: 'チェックアウトに進む',
    clearCart: 'カートを空にする',
    removedFromCart: '{{name}}をカートから削除しました',
    cartIsEmpty: 'カートは空です',
    cartCleared: 'カートを空にしました'
  },
  propertyDetail: {
    loading: '物件詳細を読み込み中...',
    notFound: '物件が見つかりません',
    backToProperties: '物件一覧に戻る',
    retry: '再試行',
    invalidData: '無効な物件データ',
    featured: 'おすすめ',
    editProperty: '物件を編集',
    editPropertyDetails: '物件詳細を編集',
    favorite: 'お気に入り',
    share: '共有',
    initialCost: '初期費用',
    rent: '家賃',
    maintenanceFee: '管理費',
    keyMoney: '礼金',
    monthlyRent: '月額家賃',
    size: 'サイズ',
    layout: '間取り',
    takeAction: 'アクション',
    quickInfo: 'クイック情報',
    applyNow: '今すぐ申し込む',
    contactAgent: 'エージェントに連絡',
    requestVisit: '見学をリクエスト',
    removeFromFavorites: 'お気に入りから削除',
    addToFavorites: 'お気に入りに追加',
    shareProperty: '物件を共有',
    pricingDetails: '料金詳細',
    monthlyTotal: '月額合計',
    initialPayment: '初期支払い',
    locationMap: '位置マップ',
    propertyAddress: '物件住所',
    viewLargerMap: 'OpenStreetMapで大きな地図を見る',
    mapCoordinatesNotAvailable: '地図座標が利用できません',
    addressNotAvailable: '住所: 指定されていません',
    pricingDetailsTitle: '料金詳細',
    propertyTitle: '物件タイトル',
    propertyType: '物件タイプ',
    rentDescription: '家賃説明',
    initialCostDescription: '初期費用説明',
    noAdditionalRentItems: '追加の家賃項目はありません',
    noAdditionalInitialCostItems: '追加の初期費用項目はありません',
    propertyDetails: '物件詳細',
    layoutLabel: '間取り',
    bedrooms: '寝室',
    areaSqm: '面積（㎡）',
    availableFrom: '利用可能開始日',
    availableTo: '利用可能終了日',
    openEnded: '無期限',
    propertyAddressLabel: '物件住所',
    visaType: 'ビザタイプ',
    roomNumbers: '部屋番号',
    propertyAgentDetails: '物件エージェント詳細',
    agentName: 'エージェント名',
    contactEmail: '連絡先メール',
    googleMapsUrl: 'GoogleマップURL',
    viewOnGoogleMaps: 'Googleマップで見る',
    notProvided: '提供されていません',
    notSpecified: '指定されていません',
    additionalDetails: '追加詳細',
    noAdditionalDetails: 'この物件の追加詳細は提供されていません。',
    nearbyStations: '最寄り駅',
    trainStation: '駅',
    kilometers: 'キロメートル',
    minutes: '分',
    distance: '距離',
    walkingTime: '徒歩時間',
    additionalInformation: '追加情報',
    propertyId: '物件ID',
    listedDate: '掲載日',
    lastUpdated: '最終更新',
    company: '会社',
    keyFeatures: '主な特徴',
    amenities: '設備',
    rentBreakdown: '家賃内訳',
    monthlyRentItems: '月額家賃項目',
    initialCostItems: '初期費用項目',
    noImagesAvailable: '画像が利用できません',
    statusActive: 'アクティブ',
    statusRejected: '拒否',
    statusUnknown: '不明',
    property: '物件',
    locationTbd: '場所未定',
    propertyInformation: '物件情報',
    contactModal: {
      successMessage: '連絡リクエストが正常に送信されました'
    },
    visitRequestModal: {
      loginRequired: '見学をリクエストするにはログインしてください',
      seahomeEmailRequired: 'SeaHome Netのメールを使用して見学をリクエストしてください',
      seahomeEmailWarning: 'この機能はSeaHome Netのメールユーザー専用です',
      successMessage: '見学リクエストが正常に送信されました'
    },
    editModal: {
      favoriteRemoved: 'お気に入りから削除されました',
      favoriteAdded: 'お気に入りに追加されました',
      linkCopied: '物件リンクがクリップボードにコピーされました'
    }
  },
  additionalDetails: '追加詳細',
  noAdditionalDetails: 'この物件の追加詳細は提供されていません。',
  nearbyStations: '最寄り駅',
  distance: '距離',
  walkingTime: '徒歩時間',
  kilometers: 'キロメートル',
  minutes: '分',
  blog: {
    title: 'SeaHome Net ブログ',
    subtitle: '日本での生活に関する専門的な洞察、ガイド、ヒント',
    searchPlaceholder: '記事、トピック、キーワードを検索...',
    allCategories: 'すべてのカテゴリ',
    rentalGuide: '賃貸ガイド',
    studentHousing: '学生向け住宅',
    legalGuide: '法律ガイド',
    locationGuide: '場所ガイド',
    lifestyle: 'ライフスタイル',
    utilities: '公共料金',
    featuredArticles: 'おすすめ記事',
    featured: 'おすすめ',
    latestArticles: '最新記事',
    views: '閲覧数',
    likes: 'いいね',
    comments: 'コメント',
    minRead: '分で読む',
    min: '分',
    noFeaturedArticles: 'おすすめ記事はありません',
    checkBackLater: '後でおすすめコンテンツを確認してください。',
    loadingArticles: '記事を読み込み中...',
    pleaseWait: '最新のコンテンツを取得するまでお待ちください。',
    noArticlesYet: '記事はまだありません',
    workingOnContent: '素晴らしいコンテンツを作成中です。また後で確認してください！',
    subscribeForUpdates: '更新を購読',
    paginationArticles: '記事',
    paginationOf: 'の',
    readMore: '続きを読む',
    posts: {
      by: '投稿者'
    },
    noPosts: 'ブログ投稿は利用できません'
  },
  home: {
    searching: '検索中...',
    noPropertiesFound: '物件が見つかりません',
    contactUs: 'お問い合わせ',
    untitledProperty: 'タイトルなしの物件',
    locationTbd: '場所未定',
    layoutTbd: '間取り未定',
    cancel: 'キャンセル',
    sendMessage: 'メッセージを送信',
    yourMessageSent: 'メッセージが送信されました！すぐにご連絡いたします。',
    requestSent: '物件リクエストが送信されました！24時間以内にマッチする物件をご紹介いたします。',
    requestFailed: 'リクエストに失敗しました。もう一度お試しいただくか、サポートにお問い合わせください。',
    failedToLoadProperties: '物件の読み込みに失敗しました',
    failedToLoadPrefectures: '都道府県の読み込みに失敗しました。ページを更新してください。',
    failedToLoadCities: '市区町村の読み込みに失敗しました。ページを更新してください。',
    failedToLoadStations: '駅の読み込みに失敗しました。もう一度お試しください。',
    invalidStationData: '無効な駅データが検出されました。ページを更新してください。',
    pleaseFillRequiredFields: '必須項目を入力してください: {{fields}}',
    requestFailedConnection: 'リクエストに失敗しました。接続を確認してもう一度お試しください。'
  },
  requestPanel: {
    title: '物件リクエストを送信',
    subtitle: 'ご希望をお聞かせください。理想の住まいを見つけます',
    yourName: 'お名前',
    yourEmail: 'メールアドレス',
    rentBudget: '家賃予算',
    initialCost: '初期費用',
    residents: '居住者',
    numberOfPersons: '人数',
    childrenUnder10: '10歳未満のお子様',
    moveInDate: '入居希望日',
    layout: '間取り',
    japaneseLevel: '日本語レベル',
    visaType: 'ビザタイプ',
    prefecture: '都道府県',
    additionalNotes: '追加メモ',
    countryCode: '国コード',
    phoneNumber: '電話番号',
    whatsAppAvailable: 'WhatsApp利用可能',
    nearestStationsIn: '{{city}}の最寄り駅',
    loadingStations: '駅を読み込み中...',
    searchStations: '駅を検索...',
    noStationsFoundForSearch: '「{{query}}」に一致する駅が見つかりません',
    otherStation: 'その他の駅',
    add: '追加',
    cancel: 'キャンセル',
    selectedStations: '選択された駅 ({{count}})',
    noStationsFound: '駅が見つかりません',
    tryDifferentCity: '別の都市をお試しください',
    submitButton: 'リクエストを送信',
    loginToRequest: 'ログインしてリクエストを送信',
    residentsOptions: {
      alone: '一人',
      family: '家族',
      friends: '友人',
      couple: 'カップル'
    },
    childrenOptions: {
      yes: 'はい',
      no: 'いいえ'
    },
    japaneseLevelOptions: {
      none: 'なし',
      basic: '初級',
      conversational: '会話',
      fluent: '流暢',
      native: 'ネイティブ'
    },
    whatsAppOptions: {
      yes: 'はい',
      no: 'いいえ'
    }
  },
  featuredProperties: {
    title: 'おすすめ物件',
    subtitle: '厳選されたプレミアム物件のコレクションをご紹介',
    searchButton: '物件を検索',
    loading: '物件を読み込み中...',
    noProperties: '物件が見つかりません'
  },
  formOptions: {
    rentBudget: {
      below30000: '¥30,000未満',
      '30000to40000': '¥30,000 - ¥40,000',
      '40000to50000': '¥40,000 - ¥50,000',
      '50000to60000': '¥50,000 - ¥60,000',
      '60000to70000': '¥60,000 - ¥70,000',
      '70000to80000': '¥70,000 - ¥80,000',
      '80000to100000': '¥80,000 - ¥100,000',
      '100000to120000': '¥100,000 - ¥120,000',
      '120000to150000': '¥120,000 - ¥150,000',
      above150000: '¥150,000以上'
    },
    initialCost: {
      below100000: '¥100,000未満',
      '100000to150000': '¥100,000 - ¥150,000',
      '150000to200000': '¥150,000 - ¥200,000',
      '200000to250000': '¥200,000 - ¥250,000',
      '250000to300000': '¥250,000 - ¥300,000',
      '300000to400000': '¥300,000 - ¥400,000',
      '400000to500000': '¥400,000 - ¥500,000',
      above500000: '¥500,000以上'
    },
    layouts: {
      '1R': '1R',
      '1K': '1K',
      '1DK': '1DK',
      '1LDK': '1LDK',
      '2K': '2K',
      '2DK': '2DK',
      '2LDK': '2LDK',
      '3K': '3K',
      '3LDK': '3LDK'
    },
    bedrooms: {
      '1': '1寝室',
      '2': '2寝室',
      '3': '3寝室',
      '4': '4寝室',
      '5': '5+寝室'
    },
    propertyTypes: {
      apartment: 'アパート',
      house: '戸建て',
      condo: 'マンション',
      villa: 'ヴィラ',
      studio: 'スタジオ',
      penthouse: 'ペントハウス'
    },
    priceRanges: {
      '0': '指定なし',
      '50000': '¥50,000以上',
      '100000': '¥100,000以上',
      '150000': '¥150,000以上',
      '200000': '¥200,000以上',
      '300000': '¥300,000以上',
      '500000': '¥500,000まで',
      '1000000': '¥1,000,000まで',
      '2000000': '¥2,000,000まで'
    },
    floorLevels: {
      ground: '1階',
      low: '低層階',
      mid: '中層階',
      high: '高層階',
      penthouse: 'ペントハウス'
    },
    parking: {
      available: '利用可能',
      notAvailable: '利用不可'
    },
    furnishing: {
      furnished: '家具付き',
      semiFurnished: 'セミ家具付き',
      unfurnished: '家具なし'
    },
    petPolicy: {
      allowed: '可',
      catsOnly: '猫のみ',
      dogsOnly: '犬のみ',
      notAllowed: '不可'
    },
    amenities: {
      essential: '基本設備',
      airConditioning: 'エアコン',
      heating: '暖房',
      wifi: 'WiFi',
      balcony: 'バルコニー',
      elevator: 'エレベーター',
      securitySystem: 'セキュリティシステム',
      kitchenAppliances: 'キッチン家電',
      refrigerator: '冷蔵庫',
      microwave: '電子レンジ',
      dishwasher: '食洗機',
      oven: 'オーブン',
      washingMachine: '洗濯機',
      dryer: '乾燥機',
      luxuryFeatures: '高級設備',
      pool: 'プール',
      gym: 'ジム',
      sauna: 'サウナ',
      garden: '庭',
      concierge: 'コンシェルジュ',
      doorman: 'ドアマン'
    },
    visaTypes: {
      all: 'すべて',
      student: '学生',
      work: '就労',
      tourist: '観光',
      spouse: '配偶者',
      permanent: '永住',
      japanese: '日本人'
    },
    distanceToStation: {
      '0to5': '0-5 km',
      '5to10': '5-10 km',
      '10to15': '10-15 km',
      '15to20': '15-20 km',
      '20plus': '20+ km'
    },
    buildingAge: {
      '0to5': '0-5年',
      '5to10': '5-10年',
      '10to20': '10-20年',
      '20to30': '20-30年',
      '30plus': '30年以上'
    },
    viewType: {
      city: '都市景観',
      ocean: '海景',
      mountain: '山景',
      garden: '庭園景観',
      park: '公園景観'
    }
  },
  placeholders: {
    selectMoveInDate: '入居希望日を選択',
    selectLayout: '間取りを選択',
    selectJapaneseLevel: '日本語レベルを選択',
    selectVisaType: 'ビザタイプを選択',
    selectPrefecture: '都道府県を選択',
    cityWard: '市区町村',
    selectCityOrWard: '市区町村を選択',
    selectNumberOfPersons: '人数を選択',
    doYouHaveChildrenUnder10: '10歳未満のお子様はいらっしゃいますか？',
    additionalRequirements: '追加要件やメモ',
    enterYourPhoneNumber: '電話番号を入力',
    isWhatsAppAvailable: 'WhatsAppは利用可能ですか？',
    typeStationName: '駅名を入力',
    enterYourName: 'お名前を入力',
    enterYourEmail: 'メールアドレスを入力',
    searchByKeyword: 'キーワードで検索',
    propertyType: '物件タイプ',
    prefecture: '都道府県',
    minPrice: '最低価格',
    maxPrice: '最高価格',
    minArea: '最小面積',
    maxArea: '最大面積',
    bedrooms: '寝室',
    floorLevel: '階層',
    parking: '駐車場',
    furnishing: '家具',
    petPolicy: 'ペット可',
    visaTypes: 'ビザタイプ',
    distanceToStation: '駅までの距離',
    buildingAge: '築年数',
    viewType: '眺望'
  },
  units: {
    sqm: '㎡'
  },
  common: {
    clearAll: 'すべてクリア',
    loading: '読み込み中...',
    noDataAvailable: 'データがありません',
    loadingPrefectures: '都道府県を読み込み中...',
    noPrefecturesAvailable: '都道府県が利用できません',
    loadingCities: '市区町村を読み込み中...',
    noCitiesAvailable: '市区町村が利用できません',
    noCitiesFoundForPrefecture: 'この都道府県の市区町村が見つかりません'
  },
  furniture: {
    title: '家具',
    subtitle: 'ご自宅に最適なプレミアム家具をお探しください',
    loading: '家具を読み込み中...',
    new: '新着',
    featured: 'おすすめ',
    bestSeller: 'ベストセラー',
    viewDetails: '詳細を見る',
    viewAll: 'すべての家具を見る',
    categories: {
      beds: 'ベッド',
      tables: 'テーブル',
      chairs: '椅子',
      sofas: 'ソファ',
      storage: '収納',
      lighting: '照明',
      decor: '装飾'
    }
  },
  services: {
    title: 'サービス',
    subtitle: 'あらゆるニーズに対応する包括的な不動産ソリューション',
    buy: {
      badge: '購入',
      title: '住宅購入',
      description: '専門家のガイダンスと豊富な物件リストで理想の住まいを見つけましょう。',
      button: '今すぐ購入'
    },
    rent: {
      badge: '賃貸',
      title: '住宅賃貸',
      description: 'あなたのライフスタイルと予算に合った賃貸物件を発見しましょう。',
      button: '今すぐ借りる'
    },
    manage: {
      badge: '管理',
      title: '物件管理',
      description: '投資を最大化するためのプロフェッショナルな物件管理サービス。',
      button: '詳細を見る'
    }
  },
  agents: {
    title: '不動産エージェントをご紹介',
    subtitle: '経験豊富なエージェントが、理想の物件探しをお手伝いします',
    viewProfile: 'プロフィールを見る',
    kurosawaShiiho: {
      title: 'シニア不動産エージェント、SeaHome Realty',
      description: '高級物件と国際的なクライアントを専門とする経験豊富なエージェント。'
    },
    sahanAbeysinghe: {
      title: '不動産スペシャリスト、SeaHome Realty',
      description: '国際的なクライアントが日本で理想の物件を見つけるのを専門としています。',
      fullBio: 'Sahan Abeysingheは国際的な移住と多言語サポートを専門としています。'
    },
    kimuraYasushi: {
      title: '投資物件エキスパート、SeaHome Realty',
      description: '投資物件と不動産ポートフォリオ管理を専門としています。',
      fullBio: '木村康は投資物件販売において実績があります。'
    },
    nakayamaYuuki: {
      title: '高級物件スペシャリスト、SeaHome Realty',
      description: '厳選されたクライアント向けのプレミアム物件を見つけることに専念しています。'
    }
  },
  testimonials: {
    title: 'お客様の声',
    subtitle: 'ご満足いただいているお客様からの推薦文をお読みください',
    noTestimonials: '推薦文が利用できません'
  },
  apartmentLayouts: {
    title: 'アパートの間取り',
    subtitle: '日本のアパートの間取りを理解する',
    japanStandard: '日本標準',
    layouts: {
      '1R': {
        label: '1R',
        desc: 'リビングと寝室が一体となったワンルームで、小さなキッチンエリア付きです。'
      },
      '1K': {
        label: '1K',
        desc: '1部屋とキッチンが分離したタイプ。キッチンがリビング/寝室エリアから分離されています。'
      },
      '1DK': {
        label: '1DK',
        desc: '1部屋とダイニングキッチン。DKエリアが広く、食事に使用できます。'
      },
      '1LDK': {
        label: '1LDK',
        desc: '1寝室とリビング、ダイニング、キッチン。カップルや小さな家族に最適です。'
      },
      '2K': {
        label: '2K',
        desc: '2部屋とキッチンが分離したタイプ。ルームメイトや小さな家族に適しています。'
      },
      '2DK': {
        label: '2DK',
        desc: '2部屋とダイニングキッチン。ダイニングとリビングのスペースがより広いです。'
      },
      '2LDK': {
        label: '2LDK',
        desc: '2寝室とリビング、ダイニング、キッチン。小さな家族に快適です。'
      },
      '3K': {
        label: '3K',
        desc: '3部屋とキッチンが分離したタイプ。お子様のいるご家族に最適です。'
      },
      '3DK': {
        label: '3DK',
        desc: '3部屋とダイニングキッチン。家族向けの広々とした間取りです。'
      },
      '3LDK': {
        label: '3LDK',
        desc: '3寝室とリビング、ダイニング、キッチン。大きな家族に最適です。'
      },
      '4LDK': {
        label: '4LDK',
        desc: '4寝室とリビング、ダイニング、キッチン。大きな家族に最適です。'
      },
      '5KPlus': {
        label: '5K+',
        desc: '5部屋以上のキッチン付き。複数の寝室がある高級マンションです。'
      }
    }
  },
  faq: {
    title: 'よくある質問',
    subtitle: 'サービスに関するよくある質問の回答を見つける',
    questions: {
      search: {
        q: '物件をどのように検索しますか？',
        a: 'ページ上部の検索バーを使用して物件を検索できます。場所、価格、サイズ、その他の条件でフィルタリングして、理想の住まいを見つけてください。'
      },
      documents: {
        q: '物件を借りるにはどのような書類が必要ですか？',
        a: '通常、身分証明書、収入証明、在職証明書、保証人が必要です。エージェントが具体的な要件についてご案内します。'
      },
      fees: {
        q: '物件を借りる際にはどのような費用がかかりますか？',
        a: '一般的な費用には、敷金、礼金、仲介手数料、保険が含まれます。正確な金額は物件と大家によって異なります。エージェントが詳細な内訳を提供します。'
      },
      viewings: {
        q: '物件見学を手配できますか？',
        a: 'はい！エージェントに連絡して物件見学をスケジュールできます。週末や夜間など、ご都合の良い時間に見学を手配できます。'
      },
      support: {
        q: '複数の言語でサポートを提供していますか？',
        a: 'はい、英語と日本語を含む多言語サポートを提供しています。国際的なエージェントが複数の言語に堪能で、お手伝いします。'
      }
    }
  },
  cta: {
    title: '理想の住まいを見つける準備はできていますか？',
    subtitle: '今日から物件検索を始めるか、専門のエージェントにお問い合わせください',
    browseButton: '物件を閲覧',
    contactButton: 'お問い合わせ'
  },
  footer: {
    companyName: 'Seahomenet',
    companyDescription: '日本で理想の住まいを見つけるための信頼できるパートナー。多言語サポートを備えた包括的な不動産サービスを提供しています。',
    followUs: 'ソーシャルメディアでフォローする',
    quickLinks: 'クイックリンク',
    properties: '物件',
    home: 'ホーム',
    contactUs: 'お問い合わせ',
    blog: 'ブログ',
    findAgent: 'エージェントを探す',
    furniture: '家具',
    contactInfo: '連絡先情報',
    phoneNumber: '電話番号',
    emailAddress: 'メールアドレス',
    officeAddress: 'オフィス住所',
    officeAddressText: '〒237-0064 神奈川県横須賀市追浜町2-6 1F',
    newsletterTitle: 'ニュースレターを購読',
    emailPlaceholder: 'メールアドレスを入力',
    subscribeButton: '購読',
    copyright: '© {{year}} SeaHome Net. 全著作権所有。',
    privacyPolicy: 'プライバシーポリシー',
    termsOfService: '利用規約',
    madeWithLove: '❤️で作られました',
    poweredBy: 'Powered by',
    poweredByCompany: 'Kaishi Innovations.com'
  },
  applicationForm: {
    typeOfInsurance: '保険の種類',
    selectInsuranceType: '保険の種類を選択',
    pleaseSelectInsuranceType: '保険の種類を選択してください',
    specifyInsuranceType: '保険の種類を指定',
    enterInsuranceType: '保険の種類を入力',
    insuranceTypes: {
      shakaiHoken: '社会保険 (Shakai Hoken) – 社会保険',
      kenkoHoken: '健康保険 (Kenko Hoken) – 健康保険',
      koseiNenkinHoken: '厚生年金保険 (Kosei Nenkin Hoken) – 厚生年金保険',
      koyoHoken: '雇用保険 (Koyo Hoken) – 雇用保険',
      rosaiHoken: '労災保険 (Rōsai Hoken) – 労災保険',
      kokuminHoken: '国民保険 (Kokumin Hoken) – 国民保険',
      other: 'その他'
    }
  },
  furnitureVendorDashboard: {
    header: {
      title: 'SeaHome Net',
      subtitleAdmin: '管理者 - 家具管理',
      subtitleVendor: '家具ベンダーダッシュボード',
      goBack: '戻る',
      goBackHome: 'ホームに戻る',
      user: 'ユーザー',
      profileSettings: 'プロフィール設定',
      accountSettings: 'アカウント設定',
      logout: 'ログアウト'
    },
    auth: {
      required: '認証が必要です',
      message: 'このダッシュボードにアクセスするには、家具ベンダーまたは管理者としてログインする必要があります。',
      forUser: 'Kimura Yasushiさんへ：',
      instructions: '"furniture_vendor"ロールを持っているため、通常のログインシステムからログインする必要があります：',
      step1: 'メインログインページに移動',
      step2: 'メールアドレスでログイン: ykimura@seahome.jp',
      step3: 'このダッシュボードに自動的にリダイレクトされます',
      goToMainLogin: 'メインログインへ',
      availableTokens: '利用可能な認証トークン：',
      vendorToken: 'ベンダートークン：',
      adminToken: '管理者トークン：',
      userToken: 'ユーザートークン：',
      found: '✅ 見つかりました',
      notFound: '❌ 見つかりません',
      mainLogin: 'メインログイン',
      furnitureVendorLogin: '家具ベンダーログイン'
    },
    sidebar: {
      addNewFurniture: '新しい家具を追加',
      dashboardOverview: 'ダッシュボード概要',
      productManagement: '商品管理',
      categoryManagement: 'カテゴリ管理',
      orderManagement: '注文管理',
      customerManagement: '顧客管理',
      inventoryManagement: '在庫管理',
      paymentFinance: '支払い・財務',
      deliveryManagement: '配送管理',
      promotionsDiscounts: 'プロモーション・割引',
      analytics: '分析',
      settings: '設定'
    },
    dashboard: {
      totalSales: '総売上',
      totalOrders: '総注文数',
      totalCustomers: '総顧客数',
      totalProducts: '総商品数',
      monthlyRevenue: '月次売上',
      revenueChart: '売上グラフがここに表示されます',
      lowStockAlerts: '在庫不足アラート',
      noLowStockAlerts: '在庫不足アラートはありません',
      allProductsSufficient: 'すべての商品に十分な在庫があります。',
      alert: '{{product}}: {{currentStock}} 残り（最小: {{minStock}}）',
      recentFurniture: '最近の家具',
      viewAll: 'すべて表示'
    },
    products: {
      title: '商品管理',
      addNewProduct: '新しい商品を追加',
      product: '商品',
      category: 'カテゴリ',
      price: '価格',
      stock: '在庫',
      status: 'ステータス',
      rating: '評価',
      actions: '操作',
      viewDetails: '詳細を表示',
      edit: '編集',
      delete: '削除',
      statusActive: 'アクティブ',
      statusInactive: '非アクティブ',
      statusOutOfStock: '在庫切れ',
      statusDiscontinued: '販売終了',
      showingItems: '{{range0}}-{{range1}} / {{total}} 件'
    },
    categories: {
      title: 'カテゴリ管理',
      addCategory: 'カテゴリを追加',
      name: '名前',
      subcategories: 'サブカテゴリ',
      actions: '操作',
      edit: '編集',
      delete: '削除',
      none: 'なし',
      noCategories: 'カテゴリが見つかりません。最初のカテゴリを追加してください。',
      editCategory: 'カテゴリを編集',
      addCategoryTitle: 'カテゴリを追加',
      categoryName: 'カテゴリ名',
      enterCategoryName: 'カテゴリ名を入力（例：ソファ、テーブル、椅子）',
      enterCategoryNamePlaceholder: 'カテゴリ名を入力',
      subcategoriesHelp: 'カンマで区切ってサブカテゴリを入力（例：セクショナル、ラブシート、リクライナー）',
      subcategoriesPlaceholder: 'カンマで区切ってサブカテゴリを入力',
      cancel: 'キャンセル',
      updateCategory: 'カテゴリを更新',
      createCategory: 'カテゴリを作成',
      deleteCategory: 'カテゴリを削除',
      deleteConfirm: '"{{name}}"を削除してもよろしいですか？この操作は元に戻せません。',
      deleteButton: '削除',
      categoryUpdated: 'カテゴリが正常に更新されました',
      categoryCreated: 'カテゴリが正常に作成されました',
      categoryDeleted: 'カテゴリが正常に削除されました',
      failedToSave: 'カテゴリの保存に失敗しました',
      failedToDelete: 'カテゴリの削除に失敗しました',
      categoryNameMinLength: 'カテゴリ名は2文字以上である必要があります'
    },
    orders: {
      title: '注文管理',
      allOrders: 'すべての注文',
      pending: '保留中',
      shipped: '出荷済み',
      delivered: '配達済み',
      cancelled: 'キャンセル済み',
      orderId: '注文ID',
      customer: '顧客',
      products: '商品',
      total: '合計',
      status: 'ステータス',
      date: '日付',
      actions: '操作',
      view: '表示',
      update: '更新',
      print: '印刷',
      noOrders: '注文が見つかりません。お客様が商品を購入し始めると、注文がここに表示されます。',
      statusPending: '保留中',
      statusShipped: '出荷済み',
      statusDelivered: '配達済み',
      statusCancelled: 'キャンセル済み'
    },
    customers: {
      title: '顧客管理',
      sendNewsletter: 'ニュースレターを送信',
      name: '名前',
      email: 'メール',
      phone: '電話',
      totalOrders: '総注文数',
      totalSpent: '総支出',
      lastOrder: '最終注文',
      status: 'ステータス',
      actions: '操作',
      view: '表示',
      emailAction: 'メール',
      call: '電話',
      noCustomers: '顧客が見つかりません。お客様が商品を購入し始めると、顧客データがここに表示されます。',
      statusActive: 'アクティブ',
      statusInactive: '非アクティブ'
    },
    inventory: {
      title: '在庫管理',
      addSupplier: 'サプライヤーを追加',
      product: '商品',
      currentStock: '現在の在庫',
      minStock: '最小在庫',
      maxStock: '最大在庫',
      supplier: 'サプライヤー',
      lastRestock: '最終入荷',
      nextRestock: '次回入荷',
      actions: '操作',
      edit: '編集',
      restock: '入荷',
      noInventory: '在庫データが見つかりません。商品を追加すると、在庫追跡が利用可能になります。'
    },
    payments: {
      title: '支払い・財務',
      daily: '日次',
      weekly: '週次',
      monthly: '月次',
      paymentId: '支払いID',
      orderId: '注文ID',
      amount: '金額',
      method: '方法',
      status: 'ステータス',
      date: '日付',
      actions: '操作',
      view: '表示',
      download: 'ダウンロード',
      paid: '支払済み',
      pending: '保留中',
      failed: '失敗',
      noPayments: '支払い記録が見つかりません。お客様が購入し始めると、支払いデータがここに表示されます。',
      statusPaid: '支払済み',
      statusPending: '保留中',
      statusFailed: '失敗'
    },
    delivery: {
      title: '配送管理',
      trackDelivery: '配送を追跡',
      deliveryId: '配送ID',
      orderId: '注文ID',
      customer: '顧客',
      address: '住所',
      status: 'ステータス',
      tracking: '追跡',
      partner: 'パートナー',
      actions: '操作',
      track: '追跡',
      update: '更新',
      shipped: '出荷済み',
      delivered: '配達済み',
      pending: '保留中',
      noDeliveries: '配送記録が見つかりません。注文が作成されると、配送追跡が利用可能になります。',
      statusShipped: '出荷済み',
      statusDelivered: '配達済み',
      statusPending: '保留中'
    },
    promotions: {
      title: 'プロモーション・割引',
      createPromotion: 'プロモーションを作成',
      name: '名前',
      type: 'タイプ',
      value: '値',
      startDate: '開始日',
      endDate: '終了日',
      status: 'ステータス',
      actions: '操作',
      edit: '編集',
      delete: '削除',
      active: 'アクティブ',
      inactive: '非アクティブ',
      noPromotions: 'プロモーションが見つかりません。最初のプロモーションを作成して、より多くのお客様を引き付けましょう。',
      statusActive: 'アクティブ',
      statusInactive: '非アクティブ'
    },
    analytics: {
      mostViewedProducts: '最も閲覧された商品',
      mostSoldProducts: '最も売れた商品',
      revenueTrends: '売上傾向',
      revenueTrendsChart: '売上傾向グラフがここに表示されます'
    },
    settings: {
      title: '設定',
      saveSettings: '設定を保存',
      websiteTheme: 'ウェブサイトテーマ',
      light: 'ライト',
      dark: 'ダーク',
      primaryColor: 'プライマリカラー',
      notifications: '通知',
      emailNotifications: 'メール通知',
      smsNotifications: 'SMS通知',
      pushNotifications: 'プッシュ通知'
    },
    furnitureModal: {
      editFurniture: '家具を編集',
      addNewFurniture: '新しい家具を追加',
      productName: '商品名',
      enterProductName: '商品名を入力',
      enterProductNamePlaceholder: '商品名を入力',
      pleaseEnterProductName: '商品名を入力してください',
      category: 'カテゴリ',
      selectCategory: 'カテゴリを選択',
      selectCategoryPlaceholder: 'カテゴリを選択',
      pleaseSelectCategory: 'カテゴリを選択してください',
      description: '説明',
      enterDescription: '商品説明を入力',
      enterDescriptionPlaceholder: '商品説明を入力',
      pleaseEnterDescription: '説明を入力してください',
      price: '価格（¥）',
      pleaseEnterPrice: '価格を入力してください',
      brand: 'ブランド',
      enterBrandName: 'ブランド名を入力',
      enterBrandNamePlaceholder: 'ブランド名を入力',
      stockQuantity: '在庫数量',
      pleaseEnterStockQuantity: '在庫数量を入力してください',
      sku: 'SKU',
      enterSkuCode: 'SKUコードを入力',
      enterSkuCodePlaceholder: 'SKUコードを入力',
      materials: '素材',
      selectMaterials: '素材を選択',
      selectMaterialsPlaceholder: '素材を選択',
      pleaseSelectMaterials: '素材を選択してください',
      colors: '色',
      selectColors: '色を選択',
      selectColorsPlaceholder: '色を選択',
      pleaseSelectColors: '色を選択してください',
      dimensions: {
        length: '長さ（オプション）',
        width: '幅（オプション）',
        height: '高さ（オプション）',
        unit: '単位（オプション）',
        unitPlaceholder: '単位'
      },
      warranty: {
        duration: '保証期間（月）',
        required: '必須',
        terms: '保証条件',
        enterWarrantyTerms: '保証条件を入力',
        enterWarrantyTermsPlaceholder: '保証条件を入力',
        pleaseEnterWarrantyTerms: '保証条件を入力してください'
      },
      shipping: {
        deliveryTime: '配送時間',
        defaultDeliveryTime: '営業日3-5日',
        weight: '配送重量（kg）（オプション）',
        cost: '配送料（¥）（オプション）'
      },
      weight: '重量（kg）（オプション）',
      tags: 'タグ',
      addTags: 'タグを追加',
      addTagsPlaceholder: 'タグを追加',
      features: '特徴',
      addFeatures: '特徴を追加',
      addFeaturesPlaceholder: '特徴を追加',
      productImages: '商品画像（オプション）',
      upload: 'アップロード',
      cancel: 'キャンセル',
      createFurniture: '家具を作成',
      updateFurniture: '家具を更新',
      creating: '作成中...',
      updating: '更新中...',
      onlyImageFiles: '画像ファイルのみアップロードできます！',
      imageTooLarge: '画像は5MB未満である必要があります！',
      uploadedSuccessfully: '{{name}}が正常にアップロードされました',
      uploadFailed: '{{name}}のアップロードに失敗しました',
      furnitureCreated: '家具が正常に作成されました',
      furnitureUpdated: '家具が正常に更新されました',
      furnitureDeleted: '家具が正常に削除されました',
      failedToSave: '家具の保存に失敗しました。もう一度お試しください。',
      failedToDelete: '家具の削除に失敗しました',
      failedToLoad: 'ダッシュボードデータの読み込みに失敗しました',
      sessionExpired: 'セッションの有効期限が切れました。再度ログインしてください。',
      invalidToken: '無効または期限切れのトークン',
      uploadErrorGeneral: 'アップロードに失敗しました',
      uploadResponseInvalid: 'アップロード応答が無効です'
    },
    messages: {
      pleaseLogin: 'このダッシュボードにアクセスするには、家具ベンダーまたは管理者としてログインしてください。',
      creatingFurniture: '家具を作成中...'
    }
  }
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: {
        translation: enTranslations
      },
      ja: {
        translation: jaTranslations
      }
    },
    fallbackLng: 'en',
    debug: false,
    returnNull: true,
    returnEmptyString: false,
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;

