export declare enum LegalForm {
    SASU = "SASU",
    SAS = "SAS",
    SARL = "SARL",
    SA = "SA",
    EURL = "EURL",
    EI = "EI",
    MICRO = "MICRO"
}
export declare class CreateCompanyDto {
    name: string;
    legal_form: LegalForm;
    siret: string;
    capital?: number;
    rcs_city: string;
    rcs?: string;
    tva_intracom?: string;
    street_number?: string;
    rm?: string;
    street?: string;
    postal_code?: string;
    city?: string;
    country?: string;
    email: string;
    phone_number: string;
    logo_url: string;
    activity_category?: string;
}
