
package org.wilsonks.backend.config;

import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.wilsonks.backend.domain.FunctionTag;
import org.wilsonks.backend.domain.IndustryTag;
import org.wilsonks.backend.domain.SkillTag;
import org.wilsonks.backend.repository.FunctionTagRepository;
import org.wilsonks.backend.repository.IndustryTagRepository;
import org.wilsonks.backend.repository.SkillTagRepository;

import java.util.List;

@Configuration
@RequiredArgsConstructor
public class TaxonomySeeder {

    @Bean
    CommandLineRunner seedTaxonomy(
            IndustryTagRepository industryRepository,
            SkillTagRepository skillRepository,
            FunctionTagRepository functionRepository) {

        return args -> {
            seedIndustries(industryRepository);
            seedSkills(skillRepository);
            seedFunctions(functionRepository);
        };
    }

    private void seedIndustries(IndustryTagRepository repository) {

        if (repository.count() > 0) {
            return;
        }

        repository.saveAll(List.of(
                industry("FinTech", "FINTECH", 10),
                industry("Banking & Financial Services", "BANKING_FINANCIAL_SERVICES", 20),
                industry("Insurance", "INSURANCE", 30),
                industry("Healthcare", "HEALTHCARE", 40),
                industry("E-commerce & Retail", "ECOMMERCE_RETAIL", 50),
                industry("SaaS", "SAAS", 60),
                industry("IT Services", "IT_SERVICES", 70),
                industry("Consulting", "CONSULTING", 80),
                industry("Telecommunications", "TELECOMMUNICATIONS", 90),
                industry("Automotive", "AUTOMOTIVE", 100),
                industry("Manufacturing", "MANUFACTURING", 110),
                industry("Logistics & Supply Chain", "LOGISTICS_SUPPLY_CHAIN", 120),
                industry("Media & Entertainment", "MEDIA_ENTERTAINMENT", 130),
                industry("Travel & Hospitality", "TRAVEL_HOSPITALITY", 140),
                industry("Education & EdTech", "EDUCATION_EDTECH", 150),
                industry("Government & Public Sector", "GOVERNMENT_PUBLIC_SECTOR", 160),
                industry("Energy & Utilities", "ENERGY_UTILITIES", 170),
                industry("Real Estate", "REAL_ESTATE", 180),
                industry("Pharmaceuticals", "PHARMACEUTICALS", 190),
                industry("HR and Talent Acquisition", "HR_TA", 200),
                industry("Other", "OTHER", 999)
        ));
    }

    private void seedSkills(SkillTagRepository repository) {

        if (repository.count() > 0) {
            return;
        }

        repository.saveAll(List.of(
                skill("Talent Acquisition", "TA", 1),
                skill("Recruitment", "HR_RECRUITMENT", 2),
                skill("Sourcing", "HR_SOURCING", 3),
                skill("HR Operations", "HR_OPERATIONS", 4),
                skill("Java", "JAVA", 10),
                skill("Spring Boot", "SPRING_BOOT", 20),
                skill("Spring Framework", "SPRING_FRAMEWORK", 30),
                skill("React", "REACT", 40),
                skill("JavaScript", "JAVASCRIPT", 50),
                skill("TypeScript", "TYPESCRIPT", 60),
                skill("Python", "PYTHON", 70),
                skill("SQL", "SQL", 80),
                skill("PostgreSQL", "POSTGRESQL", 90),
                skill("MySQL", "MYSQL", 100),
                skill("REST APIs", "REST_APIS", 110),
                skill("Microservices", "MICROSERVICES", 120),
                skill("AWS", "AWS", 130),
                skill("Microsoft Azure", "AZURE", 140),
                skill("Google Cloud", "GOOGLE_CLOUD", 150),
                skill("Docker", "DOCKER", 160),
                skill("Kubernetes", "KUBERNETES", 170),
                skill("Git", "GIT", 180),
                skill("CI/CD", "CI_CD", 190),
                skill("Apache Kafka", "APACHE_KAFKA", 200),
                skill("Redis", "REDIS", 210),
                skill("MongoDB", "MONGODB", 220),
                skill("JPA / Hibernate", "JPA_HIBERNATE", 230),
                skill("JUnit", "JUNIT", 240),
                skill("Mockito", "MOCKITO", 250),
                skill("Linux", "LINUX", 260),
                skill("System Design", "SYSTEM_DESIGN", 270),
                skill("Distributed Systems", "DISTRIBUTED_SYSTEMS", 280),
                skill("Agile / Scrum", "AGILE_SCRUM", 290),
                skill("Technical Leadership", "TECHNICAL_LEADERSHIP", 300)
        ));
    }

    private void seedFunctions(FunctionTagRepository repository) {

        List<FunctionTag> functions = List.of(

                // Engineering & Technology
                function("Software Engineering", "SOFTWARE_ENGINEERING", 10),
                function("IT Infrastructure", "IT_INFRASTRUCTURE", 20),
                function("Cloud & DevOps", "CLOUD_DEVOPS", 30),
                function("Data Engineering", "DATA_ENGINEERING", 40),
                function("Data Science & Analytics", "DATA_SCIENCE_ANALYTICS", 50),
                function("Cybersecurity", "CYBERSECURITY", 60),
                function("QA & Testing", "QA_TESTING", 70),
                function("Product Engineering", "PRODUCT_ENGINEERING", 80),

                // Product & Design
                function("Product Management", "PRODUCT_MANAGEMENT", 100),
                function("UI/UX Design", "UI_UX_DESIGN", 110),
                function("Business Analysis", "BUSINESS_ANALYSIS", 120),
                function("Project Management", "PROJECT_MANAGEMENT", 130),
                function("Program Management", "PROGRAM_MANAGEMENT", 140),

                // Sales & Business Development
                function("Sales", "SALES", 200),
                function("Business Development", "BUSINESS_DEVELOPMENT", 210),
                function("Account Management", "ACCOUNT_MANAGEMENT", 220),
                function("Customer Success", "CUSTOMER_SUCCESS", 230),
                function("Partnerships", "PARTNERSHIPS", 240),

                // Marketing & Communications
                function("Digital Marketing", "DIGITAL_MARKETING", 300),
                function("Brand Management", "BRAND_MANAGEMENT", 310),
                function("Content & Communications", "CONTENT_COMMUNICATIONS", 320),
                function("Performance Marketing", "PERFORMANCE_MARKETING", 330),
                function("Market Research", "MARKET_RESEARCH", 340),

                // Finance & Accounting
                function("Accounting", "ACCOUNTING", 400),
                function("Finance", "FINANCE", 410),
                function("Financial Planning & Analysis", "FINANCIAL_PLANNING_ANALYSIS", 420),
                function("Taxation", "TAXATION", 430),
                function("Audit & Compliance", "AUDIT_COMPLIANCE", 440),
                function("Treasury", "TREASURY", 450),

                // Human Resources
                function("Human Resources", "HUMAN_RESOURCES", 500),
                function("Talent Acquisition", "TALENT_ACQUISITION", 510),
                function("Learning & Development", "LEARNING_DEVELOPMENT", 520),
                function("HR Operations", "HR_OPERATIONS", 530),
                function("Compensation & Benefits", "COMPENSATION_BENEFITS", 540),

                // Operations & Supply Chain
                function("Business Operations", "BUSINESS_OPERATIONS", 600),
                function("Operations Management", "OPERATIONS_MANAGEMENT", 610),
                function("Supply Chain", "SUPPLY_CHAIN", 620),
                function("Procurement", "PROCUREMENT", 630),
                function("Logistics", "LOGISTICS", 640),
                function("Quality Management", "QUALITY_MANAGEMENT", 650),

                // Customer & Support
                function("Customer Support", "CUSTOMER_SUPPORT", 700),
                function("Technical Support", "TECHNICAL_SUPPORT", 710),
                function("Customer Experience", "CUSTOMER_EXPERIENCE", 720),

                // Legal & Compliance
                function("Legal", "LEGAL", 800),
                function("Risk Management", "RISK_MANAGEMENT", 810),
                function("Regulatory Compliance", "REGULATORY_COMPLIANCE", 820),

                // Administration
                function("Administration", "ADMINISTRATION", 900),
                function("Office Management", "OFFICE_MANAGEMENT", 910),
                function("Facilities Management", "FACILITIES_MANAGEMENT", 920),

                // Strategy & Consulting
                function("Strategy", "STRATEGY", 1000),
                function("Management Consulting", "MANAGEMENT_CONSULTING", 1010),
                function("Corporate Development", "CORPORATE_DEVELOPMENT", 1020),

                // Healthcare
                function("Clinical Operations", "CLINICAL_OPERATIONS", 1100),
                function("Healthcare Administration", "HEALTHCARE_ADMINISTRATION", 1110),
                function("Medical Services", "MEDICAL_SERVICES", 1120),

                // Education
                function("Teaching & Training", "TEACHING_TRAINING", 1200),
                function("Academic Administration", "ACADEMIC_ADMINISTRATION", 1210),

                // Other
                function("Other / Generalist", "OTHER_GENERALIST", 9999)
        );

        for (FunctionTag tag : functions) {
            if (repository.findByCode(tag.getCode()).isEmpty()) {
                repository.save(tag);
            }
        }
    }

    private IndustryTag industry(
            String name,
            String code,
            int displayOrder) {

        IndustryTag tag = new IndustryTag();
        tag.setName(name);
        tag.setCode(code);
        tag.setDisplayOrder(displayOrder);
        tag.setActive(true);

        return tag;
    }

    private SkillTag skill(
            String name,
            String code,
            int displayOrder) {

        SkillTag tag = new SkillTag();
        tag.setName(name);
        tag.setCode(code);
        tag.setDisplayOrder(displayOrder);
        tag.setActive(true);

        return tag;
    }

    private FunctionTag function(
            String name,
            String code,
            int displayOrder) {

        FunctionTag tag = new FunctionTag();
        tag.setName(name);
        tag.setCode(code);
        tag.setDisplayOrder(displayOrder);
        tag.setActive(true);

        return tag;
    }
}
