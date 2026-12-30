/**
 * Initial Seed Data — mirrors the live Pura Lifesciences website.
 * Used on first load when no localStorage edits exist yet.
 */
window.PURA_ADMIN_SEED = {
  enquiries: [
    {
      id: 'enq-1001',
      name: 'Dr. Ananya Deshmukh',
      organisation: 'Sahyadri Heart Institute, Pune',
      email: 'procurement@sahyadriheart.org',
      phone: '9822011223',
      interest: 'Surgical Instruments',
      message: 'Requesting quotation and catalogue for Cardiac & MICS Surgical Instruments sets.',
      status: 'new',
      createdAt: '2026-12-28T10:15:00Z'
    },
    {
      id: 'enq-1002',
      name: 'Rajesh Kulkarni',
      organisation: 'Central Care Hospital, Nagpur',
      email: 'biomed@centralcare.in',
      phone: '9890123456',
      interest: 'Surgical Instruments Repair and Service',
      message: 'Looking for annual preventive servicing & repair contract for OT instrument trays.',
      status: 'contacted',
      createdAt: '2026-12-26T14:40:00Z'
    },
    {
      id: 'enq-1003',
      name: 'Col. S. Verma',
      organisation: 'Command Hospital Procurement Cell',
      email: 'supply.cell@example.org',
      phone: '9552099887',
      interest: 'Refurbished Equipments',
      message: 'Please share availability and warranty terms for quality-checked ICU & anaesthesia equipment.',
      status: 'resolved',
      createdAt: '2026-12-22T09:05:00Z'
    }
  ],
  products: [
    {
      id: 'cardiac-surgery',
      num: '01',
      title: 'Cardiac Surgery',
      description: 'Instruments and devices for bypass, valve replacement and minimally invasive heart procedures.',
      subParts: [],
      tags: ['Cardiac Surgery', 'Valve Replacement', 'MICS'],
      active: true
    },
    {
      id: 'cardiology',
      num: '02',
      title: 'Cardiology',
      description: 'Interventional and structural heart solutions.',
      subParts: [],
      tags: ['Abbott — Structural Heart', 'Medtronic — Cardiac Rhythm', 'B. L. Lifesciences'],
      active: true
    },
    {
      id: 'interventional-radiology',
      num: '03',
      title: 'Interventional Radiology',
      description: 'Devices for vascular access, embolization and image-guided procedures.',
      subParts: [],
      tags: ['Vascular Access', 'Embolization', 'Image-Guided Procedures'],
      active: true
    },
    {
      id: 'general-surgery',
      num: '04',
      title: 'General Surgery',
      description: 'High-quality instruments and devices designed to support surgical precision.',
      subParts: [],
      tags: ['RF Surgicals', 'Surgical Disposables', 'Theatre Readiness'],
      active: true
    },
    {
      id: 'intensive-care',
      num: '05',
      title: 'Intensive Care',
      description: 'Critical care devices supporting life-saving interventions.',
      subParts: [],
      tags: ['ACT Diagnostics', 'Patient Warming', 'Critical Care'],
      active: true
    },
    {
      id: 'surgical-instruments',
      num: '06',
      title: 'Surgical Instruments',
      description: 'Precision medical instruments from global healthcare manufacturers across five specialized categories.',
      subParts: [
        'Cardiac Surgical Instruments',
        'Orthopaedics Instruments',
        'MICS Instruments',
        'Neuro and Urology Instruments',
        'General Surgery Instruments'
      ],
      tags: ['RF Surgicals — Indian Instruments', 'Quality Traceability', 'Hospital Supply'],
      active: true
    },
    {
      id: 'surgical-instruments-repair',
      num: '07',
      title: 'Surgical Instruments Repair and Service',
      description: 'Professional repair, servicing and maintenance support for surgical instruments.',
      subParts: [],
      tags: ['Instrument Repair', 'Preventive Servicing', 'Maintenance Support'],
      active: true
    },
    {
      id: 'anaesthesia',
      num: '08',
      title: 'Anaesthesia',
      description: 'Equipment supporting safe and effective anaesthetic management.',
      subParts: [],
      tags: ['Anaesthetic Systems', 'Perioperative Care', 'Patient Warming'],
      active: true
    },
    {
      id: 'refurbished-equipments',
      num: '09',
      title: 'Refurbished Equipments',
      description: 'Quality-checked refurbished medical equipment solutions for hospitals and healthcare centres.',
      subParts: [],
      tags: ['Refurbished Equipments', 'Quality Checked', 'Cost-Effective Care'],
      active: true
    }
  ],
  partners: [
    { id: 'bl', category: 'Authorized Partner', name: 'B. L. Lifesciences Pvt. Ltd.', summary: 'Trusted medical devices and cardiovascular healthcare solutions.', logo: '../assets/images/partners/bl-lifesciences.svg', active: true },
    { id: 'abbott', category: 'Structural Heart', name: 'Abbott — Structural Heart Division.', summary: 'Advanced structural heart interventions and valve technologies.', logo: '../assets/images/partners/abbott.svg', active: true },
    { id: 'medtronic', category: 'Cardiovascular', name: 'Medtronic — Cardiac Rhythm & Cardiovascular Division.', summary: 'Global cardiac rhythm management and cardiovascular medical devices.', logo: '../assets/images/partners/medtronic.svg', active: true },
    { id: 'magnet', category: 'Perfusion', name: 'Magnet Medical Pvt. Ltd. — Perfusion Cannulas.', summary: 'Specialized perfusion cannulas supporting cardiac surgical procedures.', logo: '../assets/images/partners/magnet-medical.webp', active: true },
    { id: 'rf', category: 'Surgical Precision', name: 'RF Surgicals — Indian Instruments.', summary: 'Precision Indian surgical instruments for clinical excellence.', logo: '', active: true },
    { id: 'maverick', category: 'Clinical Simulation', name: 'Maverick Solutions Pvt. Ltd. — ENT Simulators, High and Low Fidelity Mannequins.', summary: 'Medical training simulators and clinical education mannequins.', logo: '../assets/images/partners/maverick.svg', active: true }
  ],
  growth: [
    { year: '2021–22', label: '₹50L+', valueCr: 0.5 },
    { year: '2022–23', label: '₹4.6Cr+', valueCr: 4.6 },
    { year: '2023–24', label: '₹5.4Cr+', valueCr: 5.4 },
    { year: '2024–25', label: '₹8.6Cr+', valueCr: 8.6 },
    { year: '2025–26', label: '₹10Cr+', valueCr: 10.0 }
  ],
  offices: [
    { id: 'pune', type: 'Head Office', city: 'Pune', address: 'Gala No. 20, 1st Floor, Pragati Industrial Complex, Survey No. 17, Plot No. 5, Near Joshi Railway Museum, Sangam Press Road, Kothrud, Pune – 411029.', mapQuery: 'Pragati Industrial Complex Kothrud Pune 411029' },
    { id: 'nagpur', type: 'Branch Office', city: 'Nagpur', address: 'Block No. F-3, 1st Floor, Shivare Bhavan, House No. 336, Baidyanath Lane, Koradi, Sitabuldi, Nagpur – 440012.', mapQuery: 'Shivare Bhavan Sitabuldi Nagpur 440012' },
    { id: 'indore', type: 'Branch Office', city: 'Indore', address: 'Office No. 103, 1st Floor, Bahumanjila Bhavan, Muktai Nagar, New Line Telephone Nagar, Indore – 452016.', mapQuery: 'Bahumanjila Bhavan Telephone Nagar Indore 452016' }
  ],
  compliance: [
    { id: 'pune-dl', title: 'Pune Drug Licences', value: '20B-459260 & 21B-45926' },
    { id: 'nagpur-dl', title: 'Nagpur Drug Licences', value: '20B-544762 & 21B-544763' },
    { id: 'gst', title: 'GST Registration', value: '27ABAFP6076G1Z3' }
  ],
  settings: {
    companyName: 'Pura Lifesciences',
    tagline: 'Advancing Healthcare Through Innovation & Excellence.',
    email: 'puralifesciences@gmail.com',
    primaryPhone: '9890016661',
    secondaryPhone: '9552503592',
    whatsappNumber: '919890016661',
    whatsappMessage: 'Hello Pura Lifesciences, I would like to enquire about your medical devices and surgical instruments.',
    brochureUrl: 'assets/docs/pura-lifesciences-portfolio.pdf',
    enquiryStatuses: ['new', 'contacted', 'resolved', 'archived'],
    metaDescription: 'Pura Lifesciences is an Indian medical technology company supplying cardiac, interventional, surgical instruments, repair services, and refurbished equipment.',
    canonicalDomain: 'https://puralifesciences.in'
  },
  content: {
    heroEyebrow: 'Medical Technology & Healthcare Solutions',
    heroHeadline: 'Advancing Healthcare Through Innovation & Excellence.',
    heroSubtitle: 'Pura Lifesciences delivers advanced medical devices, surgical instruments and trusted healthcare solutions, connecting global medical innovations with the evolving needs of healthcare professionals.',
    heroPrimaryCta: 'Explore Our Products',
    heroSecondaryCta: 'Partner With Us',
    aboutBadge: 'Est. July 2021',
    aboutHeading: 'Bridging Global Medical Innovations with Indian Healthcare.',
    aboutStory: 'Founded with a clear vision to supply reliable medical devices and surgical instruments, we partner with world-renowned medical brands to deliver trusted solutions backed by responsive service and technical support.',
    whyChoose: [
      { id: 'w1', title: 'Trusted Global Principals', text: 'Authorized distribution relationships with leading international and Indian medical brands.' },
      { id: 'w2', title: 'Responsive Clinical Support', text: 'Dedicated teams coordinating hospital supply across Maharashtra and Madhya Pradesh.' },
      { id: 'w3', title: 'Regulatory Responsibility', text: 'Active wholesale drug licences (20B/21B) and full GST compliance.' },
      { id: 'w4', title: 'Service & Repair Expertise', text: 'Dedicated surgical instrument repair, preventive servicing, and refurbished equipment care.' }
    ],
    navLabels: ['Home', 'About Us', 'Products', 'Partners', 'Growth', 'Compliance', 'Contact'],
    footerSummary: 'An Indian medical technology and healthcare solutions company connecting global medical innovations with hospitals, clinics, and clinical professionals.',
    footerCopyright: '© 2026 Pura Lifesciences. All rights reserved.',
    privacyNote: 'We use submitted contact details strictly to respond to product enquiries, catalogues, quotations, and authorized distribution relationships.',
    termsNote: 'All website content is intended for healthcare professionals and institutional procurement teams for general informational purposes.'
  }
};
