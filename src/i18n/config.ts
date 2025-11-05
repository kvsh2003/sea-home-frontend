import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

// Inline translations - locales folder removed
const enTranslations: Record<string, any> = {
  app: {
    name: 'SeaHome Net'
  },
  header: {
    userMenu: {
      dashboard: 'Dashboard',
      settings: 'Settings',
      logout: 'Logout'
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
      linkCopied: 'Link copied to clipboard'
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
  }
};

const jaTranslations: Record<string, any> = {
  app: {
    name: 'SeaHome Net'
  },
  header: {
    userMenu: {
      dashboard: 'ダッシュボード',
      settings: '設定',
      logout: 'ログアウト'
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
      linkCopied: 'リンクがクリップボードにコピーされました'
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

