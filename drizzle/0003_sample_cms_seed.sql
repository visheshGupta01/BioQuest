-- ============================================================================
-- BIOQUEST CMS SAMPLE DATA SEED
-- IMPORTANT: Every record inserted by this script is SAMPLE / DEMONSTRATION
-- content only. It is not verified clinic information, a real patient review,
-- a real price list, or a source of medical advice. Replace it before launch.
--
-- Safe to re-run: this script replaces CMS content tables with this sample set.
-- It does NOT modify Better Auth users/sessions or CRM customer/enquiry/booking
-- data. Run only against the intended development/test Neon database.
-- Prerequisite: drizzle/0002_structured_cms.sql has been applied.
-- ============================================================================

BEGIN;

-- Preserve all package fields present in the source document.
ALTER TABLE health_packages ADD COLUMN IF NOT EXISTS short_description text NOT NULL DEFAULT '';
ALTER TABLE health_packages ADD COLUMN IF NOT EXISTS category text NOT NULL DEFAULT '';
ALTER TABLE health_packages ADD COLUMN IF NOT EXISTS preparation text NOT NULL DEFAULT '';
ALTER TABLE health_packages ADD COLUMN IF NOT EXISTS fasting text NOT NULL DEFAULT '';
ALTER TABLE health_packages ADD COLUMN IF NOT EXISTS report_time text NOT NULL DEFAULT '';
ALTER TABLE health_packages ADD COLUMN IF NOT EXISTS terms text NOT NULL DEFAULT '';

CREATE TABLE IF NOT EXISTS sample_data_manifest (
  dataset_key text PRIMARY KEY,
  label text NOT NULL,
  description text NOT NULL,
  imported_at timestamptz NOT NULL DEFAULT now()
);

-- Explicitly identify the current CMS contents as sample data.
INSERT INTO sample_data_manifest (dataset_key, label, description, imported_at)
VALUES (
  'bioquest-cms',
  'SAMPLE DATA — NOT PRODUCTION CONTENT',
  'Demonstration seed generated from the supplied BioQuest example document. Verify all contact details, prices, opening hours, services, package contents and imagery before publishing.',
  now()
)
ON CONFLICT (dataset_key) DO UPDATE SET
  label = EXCLUDED.label,
  description = EXCLUDED.description,
  imported_at = now();

-- Clear only CMS tables, in foreign-key order. CRM and authentication are kept.
DELETE FROM package_table_values;
DELETE FROM package_table_rows;
DELETE FROM package_tests;
DELETE FROM service_tests;
DELETE FROM package_service_items;
DELETE FROM health_packages;
DELETE FROM services;
DELETE FROM health_tests;
DELETE FROM health_service_catalog;
DELETE FROM reviews;
DELETE FROM trust_stats;
DELETE FROM about_gallery;
DELETE FROM slideshow_images;
DELETE FROM why_choose_features;
DELETE FROM opening_hours;
DELETE FROM site_contact;
DELETE FROM package_table_settings;

-- ---------------------------------------------------------------------------
-- Packages. Prices for packages with no supplied price are fictional examples.
-- Missing/invalid report times are normalized to a readable "24 hours".
-- ---------------------------------------------------------------------------
INSERT INTO health_packages
  (id, name, price, description, short_description, category, benefits, suitable, preparation,
   fasting, report_time, terms, duration, image, original_image, storage_key, image_alt, featured, visible, display_order)
VALUES
('10000000-0000-4000-8000-000000000001','Essential Health Checkup',929,
 'A basic preventive health screening designed to assess general health.',
 'SAMPLE SHORT DESCRIPTION: Basic preventive screening for general health.',
 'Preventive Health',
 'SAMPLE BENEFITS: General health overview; routine screening; baseline health information.',
 'SAMPLE SUITABILITY: Adults considering a routine preventive health check.',
 'SAMPLE PREPARATION: Confirm fasting and preparation requirements with the clinic before the test.',
 'SAMPLE: Fasting may be required for selected tests; confirm with the clinic.',
 '24 hours (sample estimate)',
 'SAMPLE TERMS: Package contents, eligibility and price must be confirmed before booking.',
 '30 min',
 'https://assets.bioquestpathlabs.com/cdn-cgi/image/width=1600,quality=85,format=auto/bioquest/packages/3dd11776-2e8f-4e95-84cd-6a1c5a848cfa.jpg',
 'https://assets.bioquestpathlabs.com/bioquest/packages/3dd11776-2e8f-4e95-84cd-6a1c5a848cfa.jpg',
 'bioquest/packages/3dd11776-2e8f-4e95-84cd-6a1c5a848cfa.jpg',
 'SAMPLE IMAGE: Essential Health Checkup package', true, true, 1),
('10000000-0000-4000-8000-000000000002','Comprehensive Full Body Checkup',1499,
 'A broader health assessment covering multiple major organ systems.',
 'SAMPLE SHORT DESCRIPTION: Broader preventive health assessment.',
 'Preventive Health',
 'SAMPLE BENEFITS: Broader routine screening; multiple organ-function markers.',
 'SAMPLE SUITABILITY: Adults seeking a broader preventive screening package.',
 'SAMPLE PREPARATION: Confirm fasting and preparation requirements with the clinic before the test.',
 'SAMPLE: Fasting may be required for selected tests; confirm with the clinic.',
 '24 hours (sample estimate)',
 'SAMPLE TERMS: Package contents, eligibility and price must be confirmed before booking.',
 '45 min',
 'https://res.cloudinary.com/dtcpnc1u0/image/upload/v1796648756/bioquest/health-packages/package-00a79cc3-8bd1-42ad-84a4-73fae71e5048.png',
 'https://res.cloudinary.com/dtcpnc1u0/image/upload/v1796648756/bioquest/health-packages/package-00a79cc3-8bd1-42ad-84a4-73fae71e5048.png',
 'bioquest/health-packages/package-00a79cc3-8bd1-42ad-84a4-73fae71e5048',
 'SAMPLE IMAGE: Comprehensive Full Body Checkup package', true, true, 2),
('10000000-0000-4000-8000-000000000003','Advanced Wellness Checkup',1999,
 'A preventive package covering nutritional, metabolic and wellness parameters.',
 'SAMPLE SHORT DESCRIPTION: Preventive screening including selected wellness markers.',
 'Wellness',
 'SAMPLE BENEFITS: Includes selected vitamin and metabolic screening markers.',
 'SAMPLE SUITABILITY: Adults discussing preventive screening with a healthcare professional.',
 'SAMPLE PREPARATION: Confirm fasting and preparation requirements with the clinic before the test.',
 'SAMPLE: Fasting may be required for selected tests; confirm with the clinic.',
 '24 hours (sample estimate)',
 'SAMPLE TERMS: Package contents, eligibility and price must be confirmed before booking.',
 '45 min',
 'https://res.cloudinary.com/dtcpnc1u0/image/upload/v1796648761/bioquest/health-packages/package-9aa4fdbb-afdb-4651-a653-b932a7d49be4.png',
 'https://res.cloudinary.com/dtcpnc1u0/image/upload/v1796648761/bioquest/health-packages/package-9aa4fdbb-afdb-4651-a653-b932a7d49be4.png',
 'bioquest/health-packages/package-9aa4fdbb-afdb-4651-a653-b932a7d49be4',
 'SAMPLE IMAGE: Advanced Wellness Checkup package', false, true, 3),
('10000000-0000-4000-8000-000000000004','Diabetes Care Package',1199,
 'A specialised screening package for blood sugar assessment and diabetes monitoring.',
 'SAMPLE SHORT DESCRIPTION: Selected tests for glucose and metabolic monitoring.',
 'Diabetes Care',
 'SAMPLE BENEFITS: Includes selected glucose and metabolic markers.',
 'SAMPLE SUITABILITY: People whose clinician has recommended diabetes-related monitoring.',
 'SAMPLE PREPARATION: Confirm fasting requirements and timing with the clinic.',
 'SAMPLE: Fasting may be required; confirm with the clinic.',
 '24 hours (sample estimate)',
 'SAMPLE TERMS: Package contents, eligibility and price must be confirmed before booking.',
 '30 min',
 'https://res.cloudinary.com/dtcpnc1u0/image/upload/v1796648767/bioquest/health-packages/package-1fcc605f-c9bd-44f3-9991-642f82927bde.png',
 'https://res.cloudinary.com/dtcpnc1u0/image/upload/v1796648767/bioquest/health-packages/package-1fcc605f-c9bd-44f3-9991-642f82927bde.png',
 'bioquest/health-packages/package-1fcc605f-c9bd-44f3-9991-642f82927bde',
 'SAMPLE IMAGE: Diabetes Care Package', false, true, 4),
('10000000-0000-4000-8000-000000000005','Heart Health Checkup',1399,
 'A screening package focused on cardiovascular risk factors and metabolic health.',
 'SAMPLE SHORT DESCRIPTION: Selected cardiovascular risk and metabolic markers.',
 'Heart Health',
 'SAMPLE BENEFITS: Selected lipid and metabolic markers for clinician review.',
 'SAMPLE SUITABILITY: Adults discussing cardiovascular risk assessment with a clinician.',
 'SAMPLE PREPARATION: Confirm fasting requirements and timing with the clinic.',
 'SAMPLE: Fasting may be required; confirm with the clinic.',
 '24 hours (sample estimate)',
 'SAMPLE TERMS: Package contents, eligibility and price must be confirmed before booking.',
 '30 min',
 'https://res.cloudinary.com/dtcpnc1u0/image/upload/v1796648773/bioquest/health-packages/package-d4e969ae-0e9a-4a9f-8476-6c1cfad66104.png',
 'https://res.cloudinary.com/dtcpnc1u0/image/upload/v1796648773/bioquest/health-packages/package-d4e969ae-0e9a-4a9f-8476-6c1cfad66104.png',
 'bioquest/health-packages/package-d4e969ae-0e9a-4a9f-8476-6c1cfad66104',
 'SAMPLE IMAGE: Heart Health Checkup package', false, true, 5),
('10000000-0000-4000-8000-000000000006','Senior Citizen Health Checkup',1799,
 'A health screening package designed to support older adults.',
 'SAMPLE SHORT DESCRIPTION: Selected preventive screening for older adults.',
 'Senior Wellness',
 'SAMPLE BENEFITS: Selected routine health markers for discussion with a clinician.',
 'SAMPLE SUITABILITY: Older adults; package selection should be individualized by a clinician.',
 'SAMPLE PREPARATION: Confirm fasting and preparation requirements with the clinic before the test.',
 'SAMPLE: Fasting may be required for selected tests; confirm with the clinic.',
 '24 hours (sample estimate)',
 'SAMPLE TERMS: Package contents, eligibility and price must be confirmed before booking.',
 '45 min',
 'https://res.cloudinary.com/dtcpnc1u0/image/upload/v1796648778/bioquest/health-packages/package-c7b969c8-6fe5-4bf7-8bcc-6a83b978bdf5.png',
 'https://res.cloudinary.com/dtcpnc1u0/image/upload/v1796648778/bioquest/health-packages/package-c7b969c8-6fe5-4bf7-8bcc-6a83b978bdf5.png',
 'bioquest/health-packages/package-c7b969c8-6fe5-4bf7-8bcc-6a83b978bdf5',
 'SAMPLE IMAGE: Senior Citizen Health Checkup package', true, true, 6);

-- Catalogued services and detailed service descriptions. Where the source had
-- no image, a neutral empty value is used so no fake image URL is introduced.
INSERT INTO services
(id,name,category,headline,description,intro,detail,areas,benefits,features,alt,image,original_image,storage_key,visible,display_order)
VALUES
('pathology','Pathology','Diagnostics','Understanding Health Through Accurate Diagnosis',
 'Examination of blood, urine and other body samples to help diagnose diseases and monitor health.',
 'Pathology studies diseases through examination of blood, urine, tissues and other biological samples.',
 'Laboratory specialists use microscopes, diagnostic instruments and analytical techniques to examine biological samples.',
 ARRAY['Anaemia and blood disorders','Infections and inflammation','Metabolic abnormalities','Organ-related health conditions'],
 ARRAY['Supports early disease detection','Helps monitor health over time','Supports medical diagnosis'],
 ARRAY['Biological sample examination','Routine diagnostic analysis','Health monitoring support'],
 'SAMPLE IMAGE: Pathology laboratory with microscope and diagnostic sample equipment','/images/services/path.jpeg',NULL,'bioquest/detailed-services/detail-5881d29f-cc49-4c17-8a66-e1c7807afff2',true,1),
('microbiology','Microbiology','Diagnostics','Identifying Infections at Their Source',
 'Study of microorganisms in clinical specimens to help investigate possible infectious causes of illness.',
 'Microbiology focuses on identifying microorganisms such as bacteria, viruses, fungi and parasites responsible for infections.',
 'Culture, microscopy and sensitivity testing can help identify infectious organisms and support treatment decisions.',
 ARRAY['Bacterial infections','Fungal infections','Urinary tract infections','Parasitic infections','Selected viral infections'],
 ARRAY['Identifies infectious organisms','Supports targeted treatment decisions','Assists infection management'],
 ARRAY['Microscopic examination of specimens','Culture-based laboratory methods'],
 'SAMPLE IMAGE: Microbiology laboratory culture plates and testing equipment','/images/services/micro.jpeg',NULL,'bioquest/detailed-services/detail-ee2b2ed3-6265-441e-9cfe-dd0517bb9050',true,2),
('histopathology','Histopathology','Diagnostics','Precision Diagnosis at the Tissue Level',
 'Microscopic examination of tissue samples to help identify abnormal tissue changes and disease.',
 'Histopathology examines tissue samples collected through biopsies or surgical procedures.',
 'Tissue samples are processed, sectioned, stained and examined under specialized microscopes.',
 ARRAY['Cancerous and non-cancerous tumours','Abnormal tissue growth','Inflammatory conditions','Tissue damage','Cellular abnormalities'],
 ARRAY['Supports cancer diagnosis','Enables detailed tissue assessment','Informs treatment planning'],
 ARRAY['Tissue sample examination','Microscopic tissue assessment','Evaluation of abnormal tissue changes'],
 'SAMPLE IMAGE: Histopathology microscope and stained tissue slides','/images/services/histo.jpeg',NULL,'bioquest/detailed-services/detail-53afc3a7-a062-4fff-85f9-c98c55b7de36',true,3),
('molecular-biology','Molecular Biology','Diagnostics','Advanced Diagnostics Beyond the Microscope',
 'DNA and RNA-based diagnostic methods used to investigate specific genetic material associated with disease.',
 'Molecular biology uses DNA and RNA-based techniques to examine genetic material and molecular abnormalities.',
 'Technologies such as Polymerase Chain Reaction (PCR) help identify specific genetic sequences.',
 ARRAY['Selected viral and bacterial infections','Genetic abnormalities','Inherited disorders','Disease-associated molecular changes'],
 ARRAY['Enables molecular assessment','Detects specific genetic material','Supports personalized healthcare decisions'],
 ARRAY['DNA and RNA analysis','Molecular diagnostic methods'],
 'SAMPLE IMAGE: Molecular biology laboratory DNA and PCR testing equipment','/images/services/mole.jpeg',NULL,'bioquest/detailed-services/detail-a87888ce-62f2-474e-9814-aebe48a329af',true,4),
('biochemistry','Biochemistry','Diagnostics','Understanding the Chemistry of Your Health',
 'Measurement of chemical substances, enzymes, proteins and other components in blood and body fluids.',
 'Biochemistry involves measuring chemical substances, enzymes, proteins and other components present in blood and body fluids.',
 'These investigations provide information about organ function, metabolism and biochemical processes.',
 ARRAY['Liver function','Kidney function','Blood sugar abnormalities','Cholesterol levels','Electrolyte imbalances','Metabolic disorders'],
 ARRAY['Assesses organ function','Monitors metabolic health','Supports chronic disease management'],
 ARRAY['Chemical analysis','Metabolic assessment'],
 'SAMPLE IMAGE: Biochemistry laboratory equipment',
 'https://res.cloudinary.com/dtcpnc1u0/image/upload/v1796649059/bioquest/detailed-services/detail-83c6af25-4cc4-4a52-a138-9e6475535793.png',
 'https://res.cloudinary.com/dtcpnc1u0/image/upload/v1796649059/bioquest/detailed-services/detail-83c6af25-4cc4-4a52-a138-9e6475535793.png',
 'bioquest/detailed-services/detail-83c6af25-4cc4-4a52-a138-9e6475535793',true,5),
('haematology','Haematology','Diagnostics','Comprehensive Blood Health Assessment',
 'Study of blood, blood-forming tissues and blood-related disorders.',
 'Haematology examines red blood cells, white blood cells, platelets and other blood components.',
 'These investigations help healthcare professionals identify blood-related abnormalities.',
 ARRAY['Anaemia','Blood cell abnormalities','Platelet disorders','Signs of infection','Selected blood-related diseases'],
 ARRAY['Assesses blood health','Detects blood-related abnormalities','Supports medical monitoring'],
 ARRAY['Blood cell assessment','Peripheral smear examination'],
 'SAMPLE IMAGE: Haematology laboratory equipment',
 'https://res.cloudinary.com/dtcpnc1u0/image/upload/v1796649064/bioquest/detailed-services/detail-d785e38d-1716-4509-8590-34f80577e582.png',
 'https://res.cloudinary.com/dtcpnc1u0/image/upload/v1796649064/bioquest/detailed-services/detail-d785e38d-1716-4509-8590-34f80577e582.png',
 'bioquest/detailed-services/detail-d785e38d-1716-4509-8590-34f80577e582',true,6),
('serology','Serology','Diagnostics','Detecting Infections Through Antibody and Antigen Testing',
 'Examination of blood serum to detect specific antibodies and antigens associated with infections and immune responses.',
 'Serology examines blood serum for antibodies and antigens.',
 'These tests help investigate selected infectious diseases and previous exposure to certain microorganisms.',
 ARRAY['Selected viral infections','Selected bacterial infections','Antibody responses','Previous exposure to certain infectious organisms','Selected infectious disease markers'],
 ARRAY['Supports infection diagnosis','Assesses antibody responses','Aids appropriate clinical evaluation'],
 ARRAY['Antibody testing','Antigen testing'],
 'SAMPLE IMAGE: Serology laboratory equipment',
 'https://res.cloudinary.com/dtcpnc1u0/image/upload/v1796649070/bioquest/detailed-services/detail-e16cdffd-1bb8-4a52-8e31-3cf71ded2be7.png',
 'https://res.cloudinary.com/dtcpnc1u0/image/upload/v1796649070/bioquest/detailed-services/detail-e16cdffd-1bb8-4a52-8e31-3cf71ded2be7.png',
 'bioquest/detailed-services/detail-e16cdffd-1bb8-4a52-8e31-3cf71ded2be7',true,7),
('immunology','Immunology','Diagnostics','Understanding the Body''s Natural Defence System',
 'Study of the immune system and its responses to infections, allergens and other substances.',
 'Immunology focuses on studying the immune system and its responses.',
 'Laboratory investigations measure specific antibodies, immune proteins and other markers.',
 ARRAY['Autoimmune disorders','Allergic responses','Immune system abnormalities','Selected immunodeficiency conditions','Inflammatory conditions'],
 ARRAY['Assesses immune system activity','Supports autoimmune disease investigation','Helps monitor immune-related conditions'],
 ARRAY['Immune marker assessment','Antibody and immunoglobulin testing'],
 'SAMPLE IMAGE: Immunology laboratory equipment',
 'https://res.cloudinary.com/dtcpnc1u0/image/upload/v1796649076/bioquest/detailed-services/detail-f7ad0ab4-97d6-4dce-910e-7cb99b1b8c61.png',
 'https://res.cloudinary.com/dtcpnc1u0/image/upload/v1796649076/bioquest/detailed-services/detail-f7ad0ab4-97d6-4dce-910e-7cb99b1b8c61.png',
 'bioquest/detailed-services/detail-f7ad0ab4-97d6-4dce-910e-7cb99b1b8c61',true,8),
('liquid-chromatography','Liquid Chromatography','Diagnostics','Advanced Separation Technology for Precise Analysis',
 'Analytical technique used to separate, identify and measure chemical components within a liquid sample.',
 'Liquid Chromatography separates, identifies and measures individual chemical components.',
 'High-Performance Liquid Chromatography (HPLC) can analyze selected compounds and biomarkers.',
 ARRAY['Selected haemoglobin abnormalities','Long-term blood glucose control','Selected medication concentrations','Specific biochemical compounds','Selected metabolic markers'],
 ARRAY['Separates complex sample components','Measures selected compounds precisely','Supports specialized laboratory investigations'],
 ARRAY['HPLC-based analysis','Specialized biochemical analysis'],
 'SAMPLE IMAGE: Liquid chromatography laboratory equipment',
 'https://res.cloudinary.com/dtcpnc1u0/image/upload/v1796649086/bioquest/detailed-services/detail-100804df-7e8b-4e4f-80b9-a1b41da25863.png',
 'https://res.cloudinary.com/dtcpnc1u0/image/upload/v1796649086/bioquest/detailed-services/detail-100804df-7e8b-4e4f-80b9-a1b41da25863.png',
 'bioquest/detailed-services/detail-100804df-7e8b-4e4f-80b9-a1b41da25863',true,9),
('clinical-chemistry','Clinical Chemistry','Diagnostics','Analyzing Body Fluids for Better Clinical Insights',
 'Quantitative analysis of chemical substances in blood, urine and other body fluids.',
 'Clinical Chemistry involves quantitative analysis of chemical substances in body fluids.',
 'It provides information about metabolic processes, electrolyte balance and organ function.',
 ARRAY['Blood glucose levels','Cholesterol and triglycerides','Liver and kidney function','Electrolyte balance','Protein and enzyme levels','Metabolic abnormalities'],
 ARRAY['Supports routine health assessment','Enables biochemical monitoring','Supports clinical diagnosis'],
 ARRAY['Body-fluid analysis','Biochemical measurement'],
 'SAMPLE IMAGE: Clinical chemistry laboratory equipment',
 'https://res.cloudinary.com/dtcpnc1u0/image/upload/v1796649095/bioquest/detailed-services/detail-e674dd39-ddeb-4c5a-a929-e4876cfca925.png',
 'https://res.cloudinary.com/dtcpnc1u0/image/upload/v1796649095/bioquest/detailed-services/detail-e674dd39-ddeb-4c5a-a929-e4876cfca925.png',
 'bioquest/detailed-services/detail-e674dd39-ddeb-4c5a-a929-e4876cfca925',true,10),
('hormone-endocrine','Hormone and Endocrine Testing','Diagnostics','Restoring Balance Through Better Understanding',
 'Hormone testing measures chemical messengers that regulate important body functions.',
 'Hormone testing helps evaluate metabolism, growth, reproduction and stress responses.',
 'These investigations help evaluate endocrine gland function and identify hormonal imbalances.',
 ARRAY['Thyroid disorders','Hormonal imbalances','Reproductive health','Metabolic abnormalities','Selected adrenal gland conditions'],
 ARRAY['Assesses hormonal health','Supports endocrine disorder investigation','Helps monitor treatment'],
 ARRAY['Hormone measurement','Endocrine marker assessment'],
 'SAMPLE IMAGE: Hormone and endocrine testing laboratory',
 'https://res.cloudinary.com/dtcpnc1u0/image/upload/v1796649105/bioquest/detailed-services/detail-d7dc424e-c8f8-4764-aa16-fd1169a4502a.png',
 'https://res.cloudinary.com/dtcpnc1u0/image/upload/v1796649105/bioquest/detailed-services/detail-d7dc424e-c8f8-4764-aa16-fd1169a4502a.png',
 'bioquest/detailed-services/detail-d7dc424e-c8f8-4764-aa16-fd1169a4502a',true,11),
('cardiac-screening','Cardiac Health Screening','Diagnostics','Taking Care of Your Heart',
 'Laboratory investigations that help evaluate cardiovascular risk factors and support heart health assessment.',
 'Cardiac screening evaluates selected cardiovascular risk factors.',
 'Monitoring cholesterol, blood sugar and relevant biomarkers helps assess cardiovascular risk.',
 ARRAY['High cholesterol','Cardiovascular risk factors','Lipid abnormalities','Metabolic risk factors','Selected heart-related abnormalities'],
 ARRAY['Assesses cardiovascular risk','Supports preventive healthcare','Helps monitor heart health'],
 ARRAY['Lipid assessment','Cardiovascular risk marker assessment'],
 'SAMPLE IMAGE: Cardiac health screening laboratory',
 'https://res.cloudinary.com/dtcpnc1u0/image/upload/v1796649115/bioquest/detailed-services/detail-3f0b11fa-ce0f-49e1-8c13-e8ece30236e9.png',
 'https://res.cloudinary.com/dtcpnc1u0/image/upload/v1796649115/bioquest/detailed-services/detail-3f0b11fa-ce0f-49e1-8c13-e8ece30236e9.png',
 'bioquest/detailed-services/detail-3f0b11fa-ce0f-49e1-8c13-e8ece30236e9',true,12),
('diabetes-metabolic','Diabetes and Metabolic Screening','Diagnostics','Better Monitoring for a Healthier Future',
 'Screening that measures blood glucose and evaluates selected metabolic markers.',
 'Diabetes and metabolic screening focuses on blood glucose and nutrient processing.',
 'These investigations support diagnosis and monitoring when selected by a healthcare professional.',
 ARRAY['Diabetes','Prediabetes','Abnormal blood sugar levels','Long-term glucose control','Selected metabolic abnormalities'],
 ARRAY['Identifies blood sugar abnormalities','Supports diabetes management','Enables long-term health monitoring'],
 ARRAY['Blood glucose measurement','Long-term glucose marker assessment'],
 'SAMPLE IMAGE: Diabetes and metabolic screening laboratory',
 'https://res.cloudinary.com/dtcpnc1u0/image/upload/v1796649123/bioquest/detailed-services/detail-d506c6c6-da96-4c3f-b276-22ecf221721f.png',
 'https://res.cloudinary.com/dtcpnc1u0/image/upload/v1796649123/bioquest/detailed-services/detail-d506c6c6-da96-4c3f-b276-22ecf221721f.png',
 'bioquest/detailed-services/detail-d506c6c6-da96-4c3f-b276-22ecf221721f',true,13),
('preventive-checkups','Preventive Health Checkups','Diagnostics','Prevention Begins with Awareness',
 'Selected laboratory investigations that provide a broader understanding of an individual''s health.',
 'Preventive health checkups combine selected investigations.',
 'Screening should be selected based on age, medical history and risk factors.',
 ARRAY['General health and wellness','Vitamin deficiencies','Blood sugar levels','Cholesterol levels','Liver and kidney function','Blood-related abnormalities'],
 ARRAY['Encourages proactive healthcare','Can identify potential health concerns','Supports regular wellness monitoring'],
 ARRAY['Routine screening','Wellness monitoring'],
 'SAMPLE IMAGE: Preventive health checkup laboratory',
 'https://res.cloudinary.com/dtcpnc1u0/image/upload/v1796649137/bioquest/detailed-services/detail-ed444b3f-8fb9-45d9-9dbd-a48a82d2f266.png',
 'https://res.cloudinary.com/dtcpnc1u0/image/upload/v1796649137/bioquest/detailed-services/detail-ed444b3f-8fb9-45d9-9dbd-a48a82d2f266.png',
 'bioquest/detailed-services/detail-ed444b3f-8fb9-45d9-9dbd-a48a82d2f266',true,14),
('clinical-pathology','Clinical Pathology','Diagnostics','Detailed Examination for Everyday Healthcare',
 'Examination of urine, stool and other biological fluids to identify abnormalities.',
 'Clinical pathology includes examination of urine, stool and other biological fluids.',
 'These investigations provide diagnostic information and support routine clinical assessment.',
 ARRAY['Urinary abnormalities','Selected urinary tract infections','Intestinal parasites','Digestive system abnormalities','Selected body fluid abnormalities'],
 ARRAY['Supports routine disease investigation','Assesses possible infections','Provides information for medical diagnosis'],
 ARRAY['Urine examination','Stool examination','Body-fluid analysis'],
 'SAMPLE IMAGE: Clinical pathology laboratory equipment',
 'https://res.cloudinary.com/dtcpnc1u0/image/upload/v1796649146/bioquest/detailed-services/detail-6ab36dc0-fdcd-49f5-ad73-81f7679d207e.png',
 'https://res.cloudinary.com/dtcpnc1u0/image/upload/v1796649146/bioquest/detailed-services/detail-6ab36dc0-fdcd-49f5-ad73-81f7679d207e.png',
 'bioquest/detailed-services/detail-6ab36dc0-fdcd-49f5-ad73-81f7679d207e',true,15);

-- All unique tests from packages and services are normalized into health_tests.
INSERT INTO health_tests (name, category, description, visible)
SELECT DISTINCT test_name, 'SAMPLE TEST CATALOG', 'SAMPLE CATALOG ENTRY — verify availability and clinical details before use.', true
FROM (
  VALUES
  ('Complete Blood Count (CBC)'),('Fasting Blood Sugar'),('Lipid Profile'),('Urine Routine Examination'),('Erythrocyte Sedimentation Rate (ESR)'),
  ('Liver Function Test (LFT)'),('Kidney Function Test (KFT)'),('Thyroid Profile'),('HbA1c'),('Vitamin D'),('Vitamin B12'),('Serum Calcium'),('Iron Profile'),
  ('Postprandial Blood Sugar'),('Urine Albumin-to-Creatinine Ratio'),('Total Cholesterol'),('HDL Cholesterol'),('LDL Cholesterol'),('Triglycerides'),
  ('Liver Function Test'),('Kidney Function Test'),('Blood glucose'),('Serum creatinine'),('Electrolytes'),
  ('Liver and kidney function tests, as appropriate'),('Blood culture'),('Urine culture'),('Bacterial identification'),('Fungal examination'),
  ('Antibiotic sensitivity testing'),('Biopsy examination'),('Histological analysis'),('Tumour evaluation'),('Special staining'),('PCR testing'),
  ('DNA analysis'),('RNA analysis'),('Molecular infection screening'),('Selected genetic tests'),('Blood analysis'),('Body fluid examination'),('Body fluid analysis'),
  ('Haemoglobin'),('Platelet count'),('Peripheral blood smear'),('ESR'),('Hepatitis B surface antigen'),('Hepatitis C antibody'),
  ('Dengue antibody testing'),('Selected antigen and antibody tests'),('Antinuclear Antibody (ANA)'),('Rheumatoid factor'),
  ('Immunoglobulin testing'),('IgE testing'),('Selected autoimmune markers'),('HPLC-based HbA1c testing'),('Haemoglobin variant analysis'),
  ('Selected therapeutic drug monitoring'),('Specialized biochemical analysis'),('Serum glucose'),('Cholesterol'),('Urea'),('Creatinine'),
  ('Bilirubin'),('Total protein'),('Calcium, sodium and potassium'),('TSH, T3 and T4'),('Cortisol'),('Insulin'),('Prolactin'),
  ('Testosterone'),('Reproductive hormone testing'),('HDL'),('LDL'),('Selected cardiac biomarkers when clinically indicated'),
  ('Fasting blood glucose'),('Postprandial blood glucose'),('Random blood glucose'),('Insulin testing'),('CBC'),('Routine urine examination'),
  ('Urine microscopy'),('Stool examination')
) AS supplied(test_name)
ON CONFLICT (name) DO NOTHING;

-- Link package tests.
INSERT INTO package_tests (package_id, test_id, display_order)
SELECT p.id, t.id, x.position
FROM (VALUES
('Essential Health Checkup','Complete Blood Count (CBC)',1),
('Essential Health Checkup','Fasting Blood Sugar',2),
('Essential Health Checkup','Lipid Profile',3),
('Essential Health Checkup','Urine Routine Examination',4),
('Essential Health Checkup','Erythrocyte Sedimentation Rate (ESR)',5),
('Comprehensive Full Body Checkup','Complete Blood Count (CBC)',1),
('Comprehensive Full Body Checkup','Liver Function Test (LFT)',2),
('Comprehensive Full Body Checkup','Kidney Function Test (KFT)',3),
('Comprehensive Full Body Checkup','Thyroid Profile',4),
('Comprehensive Full Body Checkup','Lipid Profile',5),
('Comprehensive Full Body Checkup','Fasting Blood Sugar',6),
('Comprehensive Full Body Checkup','HbA1c',7),
('Comprehensive Full Body Checkup','Urine Routine Examination',8),
('Advanced Wellness Checkup','Complete Blood Count (CBC)',1),
('Advanced Wellness Checkup','Liver Function Test',2),
('Advanced Wellness Checkup','Kidney Function Test',3),
('Advanced Wellness Checkup','Thyroid Profile',4),
('Advanced Wellness Checkup','Vitamin D',5),
('Advanced Wellness Checkup','Vitamin B12',6),
('Advanced Wellness Checkup','HbA1c',7),
('Advanced Wellness Checkup','Lipid Profile',8),
('Advanced Wellness Checkup','Serum Calcium',9),
('Advanced Wellness Checkup','Iron Profile',10),
('Diabetes Care Package','Fasting Blood Sugar',1),
('Diabetes Care Package','Postprandial Blood Sugar',2),
('Diabetes Care Package','HbA1c',3),
('Diabetes Care Package','Lipid Profile',4),
('Diabetes Care Package','Kidney Function Test',5),
('Diabetes Care Package','Urine Albumin-to-Creatinine Ratio',6),
('Heart Health Checkup','Total Cholesterol',1),
('Heart Health Checkup','HDL Cholesterol',2),
('Heart Health Checkup','LDL Cholesterol',3),
('Heart Health Checkup','Triglycerides',4),
('Heart Health Checkup','Fasting Blood Sugar',5),
('Heart Health Checkup','HbA1c',6),
('Heart Health Checkup','Kidney Function Test',7),
('Senior Citizen Health Checkup','Complete Blood Count (CBC)',1),
('Senior Citizen Health Checkup','Liver Function Test',2),
('Senior Citizen Health Checkup','Kidney Function Test',3),
('Senior Citizen Health Checkup','Thyroid Profile',4),
('Senior Citizen Health Checkup','Lipid Profile',5),
('Senior Citizen Health Checkup','HbA1c',6),
('Senior Citizen Health Checkup','Vitamin D',7),
('Senior Citizen Health Checkup','Vitamin B12',8),
('Senior Citizen Health Checkup','Serum Calcium',9),
('Senior Citizen Health Checkup','Urine Routine Examination',10)
) AS x(package_name,test_name,position)
JOIN health_packages p ON p.name=x.package_name
JOIN health_tests t ON t.name=x.test_name;

-- Link service test catalogues.
INSERT INTO service_tests (service_id, test_id, display_order)
SELECT s.id, t.id, x.position
FROM (VALUES
('pathology','Complete Blood Count (CBC)',1),('pathology','Routine urine examination',2),('pathology','Blood analysis',3),('pathology','Body fluid examination',4),
('microbiology','Blood culture',1),('microbiology','Urine culture',2),('microbiology','Bacterial identification',3),('microbiology','Fungal examination',4),('microbiology','Antibiotic sensitivity testing',5),
('histopathology','Biopsy examination',1),('histopathology','Histological analysis',2),('histopathology','Tumour evaluation',3),('histopathology','Special staining',4),
('molecular-biology','PCR testing',1),('molecular-biology','DNA analysis',2),('molecular-biology','RNA analysis',3),('molecular-biology','Molecular infection screening',4),('molecular-biology','Selected genetic tests',5),
('biochemistry','Liver Function Test (LFT)',1),('biochemistry','Kidney Function Test (KFT)',2),('biochemistry','Lipid Profile',3),('biochemistry','Blood glucose',4),('biochemistry','Serum creatinine',5),('biochemistry','Electrolytes',6),
('haematology','Complete Blood Count (CBC)',1),('haematology','Haemoglobin',2),('haematology','Platelet count',3),('haematology','Peripheral blood smear',4),('haematology','ESR',5),
('serology','Hepatitis B surface antigen',1),('serology','Hepatitis C antibody',2),('serology','Dengue antibody testing',3),('serology','Selected antigen and antibody tests',4),
('immunology','Antinuclear Antibody (ANA)',1),('immunology','Rheumatoid factor',2),('immunology','Immunoglobulin testing',3),('immunology','IgE testing',4),('immunology','Selected autoimmune markers',5),
('liquid-chromatography','HPLC-based HbA1c testing',1),('liquid-chromatography','Haemoglobin variant analysis',2),('liquid-chromatography','Selected therapeutic drug monitoring',3),('liquid-chromatography','Specialized biochemical analysis',4),
('clinical-chemistry','Serum glucose',1),('clinical-chemistry','Cholesterol',2),('clinical-chemistry','Urea',3),('clinical-chemistry','Creatinine',4),('clinical-chemistry','Bilirubin',5),('clinical-chemistry','Total protein',6),('clinical-chemistry','Calcium, sodium and potassium',7),
('hormone-endocrine','TSH, T3 and T4',1),('hormone-endocrine','Cortisol',2),('hormone-endocrine','Insulin',3),('hormone-endocrine','Prolactin',4),('hormone-endocrine','Testosterone',5),('hormone-endocrine','Reproductive hormone testing',6),
('cardiac-screening','Lipid Profile',1),('cardiac-screening','HDL',2),('cardiac-screening','LDL',3),('cardiac-screening','Triglycerides',4),('cardiac-screening','Selected cardiac biomarkers when clinically indicated',5),
('diabetes-metabolic','Fasting blood glucose',1),('diabetes-metabolic','Postprandial blood glucose',2),('diabetes-metabolic','HbA1c',3),('diabetes-metabolic','Random blood glucose',4),('diabetes-metabolic','Insulin testing',5),
('preventive-checkups','CBC',1),('preventive-checkups','Vitamin D',2),('preventive-checkups','Vitamin B12',3),('preventive-checkups','Thyroid profile',4),('preventive-checkups','Lipid profile',5),('preventive-checkups','Liver and kidney function tests, as appropriate',6),
('clinical-pathology','Routine urine examination',1),('clinical-pathology','Stool examination',2),('clinical-pathology','Urine microscopy',3),('clinical-pathology','Body fluid analysis',4)
) AS x(service_id,test_name,position)
JOIN services s ON s.id=x.service_id
JOIN health_tests t ON t.name=x.test_name;

-- Package service catalogue: Service1 was the only supplied example.
INSERT INTO health_service_catalog (name) VALUES ('Sample Service 1');
INSERT INTO package_service_items (package_id,service_id,display_order)
SELECT p.id,c.id,1 FROM health_packages p CROSS JOIN health_service_catalog c
WHERE c.name='Sample Service 1' AND p.name IN ('Essential Health Checkup','Comprehensive Full Body Checkup');

-- Review is deliberately fictional and clearly labelled; never present it as a
-- real patient testimonial.
INSERT INTO reviews (name,rating,review_date,review_text,approved,display_order)
VALUES ('SAMPLE REVIEW — Not a real patient',5,DATE '2026-12-15',
 'SAMPLE ONLY: This is placeholder review content for testing the website layout. It is not a real patient testimonial.',
 false,1);

INSERT INTO trust_stats (value,suffix,label,description,visible,display_order)
VALUES
(30,'%','Sample Checkups','SAMPLE METRIC — replace with a verified clinic statistic.',true,1),
(25,'%','Sample Price Difference','SAMPLE METRIC — replace with a verified and substantiated claim.',true,2);

INSERT INTO slideshow_images (title,alt,image,original_image,storage_key,visible,display_order)
VALUES
('SAMPLE SLIDE 1','SAMPLE IMAGE DESCRIPTION — replace before launch',
 'https://res.cloudinary.com/dtcpnc1u0/image/upload/v1796648377/bioquest/homepage-slideshow/slide-edc40826-ade1-4e94-b314-4f819f990efa.jpg',
 'https://res.cloudinary.com/dtcpnc1u0/image/upload/v1796648377/bioquest/homepage-slideshow/slide-edc40826-ade1-4e94-b314-4f819f990efa.jpg',
 'bioquest/homepage-slideshow/slide-edc40826-ade1-4e94-b314-4f819f990efa',true,1),
('SAMPLE SLIDE 2','SAMPLE IMAGE — replace alt text before launch',
 'https://res.cloudinary.com/dtcpnc1u0/image/upload/v1796648410/bioquest/homepage-slideshow/slide-3c0b5386-5723-47ca-bf35-a865f2685f36.jpg',
 'https://res.cloudinary.com/dtcpnc1u0/image/upload/v1796648410/bioquest/homepage-slideshow/slide-3c0b5386-5723-47ca-bf35-a865f2685f36.jpg',
 'bioquest/homepage-slideshow/slide-3c0b5386-5723-47ca-bf35-a865f2685f36',true,2),
('SAMPLE SLIDE 3','SAMPLE IMAGE — replace alt text before launch',
 'https://res.cloudinary.com/dtcpnc1u0/image/upload/v1796648415/bioquest/homepage-slideshow/slide-52b1676a-3f96-448a-afcb-fb68d400b0b2.jpg',
 'https://res.cloudinary.com/dtcpnc1u0/image/upload/v1796648415/bioquest/homepage-slideshow/slide-52b1676a-3f96-448a-afcb-fb68d400b0b2.jpg',
 'bioquest/homepage-slideshow/slide-52b1676a-3f96-448a-afcb-fb68d400b0b2',true,3);

INSERT INTO why_choose_features (icon,title,description,display_order)
VALUES
('flask','Integrated Diagnostic Services','SAMPLE COPY: A broad range of routine and specialized laboratory investigations.',1),
('map','Convenient Location & Affordable Pricing','SAMPLE COPY: Replace with verified location and current pricing information.',2),
('users','Experienced Medical Professionals','SAMPLE COPY: Replace with verified staffing and qualification details.',3),
('microscope','Laboratory Facilities','SAMPLE COPY: Replace with verified equipment and accreditation information.',4),
('calendar','Appointment Enquiries','SAMPLE COPY: Contact the team to confirm available testing slots.',5),
('heart','Patient Care','SAMPLE COPY: Clear communication and considerate patient support.',6);

-- Contact values are carried over from the supplied sample. The map URL is
-- corrected to a query-based embed for the supplied Kolkata address; verify it.
INSERT INTO site_contact (id,phone,whatsapp,email,address,map_url,hours_note)
VALUES (
  1,
  '+917250261090',
  '+917250261090',
  'bioquestdiagnosticscenter@gmail.com',
  '222/1, MC Garden Rd, Jheel Bagan, 2nd lane, Crpfcamp, Kolkata, West Bengal 700030',
  'https://www.google.com/maps?q=222%2F1%2C%20MC%20Garden%20Rd%2C%20Jheel%20Bagan%2C%202nd%20lane%2C%20Crpfcamp%2C%20Kolkata%2C%20West%20Bengal%20700030&output=embed',
  'SAMPLE HOURS: Confirm actual opening hours and home collection availability with the clinic.'
);

-- The source contained conflicting weekday hours and malformed values. These
-- are safe, fictional demonstration hours only; verify with the clinic.
INSERT INTO opening_hours (group_key,open_time,close_time,is_closed)
VALUES
('weekly',TIME '08:00',TIME '20:00',false),
('sunday',NULL,NULL,true);

INSERT INTO package_table_settings
(id,title,description,note,show_included_tests,show_package_services,service_label,show_package_price,show_next_step,next_step_label,book_button_text)
VALUES
(1,'Compare Our Health Packages',
 'SAMPLE COMPARISON: Compare the included screening tests before choosing a package.',
 'SAMPLE CONTENT ONLY. Package contents, current pricing and service arrangements must be confirmed with the clinic.',
 true,true,'Package services',false,true,'Next step','Book a Test');

-- No custom comparison rows were present in the supplied example; the CMS can
-- derive included tests from package_tests.
COMMIT;

-- Verification: the result should show the explicit sample marker and counts.
SELECT dataset_key,label,imported_at FROM sample_data_manifest WHERE dataset_key='bioquest-cms';
SELECT
 (SELECT count(*) FROM health_packages) AS sample_packages,
 (SELECT count(*) FROM services) AS sample_services,
 (SELECT count(*) FROM health_tests) AS sample_tests,
 (SELECT count(*) FROM package_tests) AS package_test_links,
 (SELECT count(*) FROM service_tests) AS service_test_links,
 (SELECT count(*) FROM reviews) AS sample_reviews;
