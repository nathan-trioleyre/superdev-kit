---
theme: personal-data
sources:
  - https://www.cnil.fr/fr/reglement-europeen-protection-donnees/chapitre4
  - https://www.cnil.fr/fr/ce-quil-faut-savoir-sur-lanalyse-dimpact-relative-la-protection-des-donnees-aipd
  - https://www.cnil.fr/fr/guide-rgpd-du-developpeur
  - https://www.edpb.europa.eu/our-work-tools/our-documents/guidelines/guidelines-42019-article-25-data-protection-design-and_en
last_verified: 2026-12-20
---
Practices for processing personal data in software (French and European context, including finance). They draw on the CNIL's GDPR guide for developers, the text of Regulation (EU) 2016/679 (as published by the CNIL) and the EDPB Guidelines 4/2019 on Article 25. They are not legal advice.

## Practices
- [judgment] Minimization: collect only the data strictly necessary for each purpose (GDPR Article 5(1)(c): adequate, relevant and limited to what is necessary); think through the data types to collect before building the application, and keep only the precision needed (for example a birth year rather than a full date, if only the year is needed).
- [judgment] Protection by default: by default only the data necessary for each specific purpose are processed (Article 25, paragraph 2), as regards the amount collected, the extent of processing, the retention period and accessibility.
- [judgment] Link each processing operation to a purpose and a legal basis (contract, legal obligation, consent...) documented in a processing map or the technical documentation, and keep the record of processing activities up to date (Article 30).
- [judgment] Define a retention period for each data category, with three phases (active database, intermediate archiving, destruction or final archiving), and make it effective through automated purging rather than manual.
- [judgment] Pseudonymize or encrypt personal data where possible (Article 32; recital 78 for pseudonymization), with a security level suited to the risk.
- [judgment] Make TLS 1.2 or 1.3 mandatory for all transmissions (website and mobile app alike), in place of SSL.
- [judgment] Individual, unique identifiers for each user and each staff member: avoid generic accounts shared between several people, and require authentication before any access to personal data.
- [judgment] Provide in the product for the exercise of data subjects' rights (access, rectification, erasure...) and state clearly where and how to exercise them; plan for erasure in backups too, and notify subcontractors so that they erase the data as well.
- [judgment] Do not use real personal data in development or test environments; build a fictitious dataset and anonymize any personal data contained in imported production configurations; minimize the data written to logs and keep sensitive data out of them.
- [judgment] Assess the value of each library, SDK or third-party service before adding it: each added element widens the attack surface, and some SDKs or libraries earn revenue from personal data collected in the apps that embed them, so check that they comply with data protection rules (including consent collection).
- [judgment] Provide for notifying personal data breaches: the controller notifies the supervisory authority without undue delay and, where feasible, within 72 hours of becoming aware of it, unless the breach is unlikely to result in a risk to individuals' rights and freedoms; a later notification must state the reasons for the delay (Article 33(1)).
- [judgment] Before a processing operation likely to result in a high risk to individuals, check whether a data protection impact assessment (DPIA) is required, seeking the advice of the data protection officer where one has been designated (Article 35(2)): GDPR Article 35 requires it notably for the systematic and extensive evaluation of personal aspects based on automated processing (profiling) with significant effects, large-scale processing of special categories of data or criminal data, and systematic large-scale monitoring of a publicly accessible area; the CNIL publishes the list of processing operations concerned and a PIA tool.
