
import { faker } from '@faker-js/faker';

export class DataFactory {

    /**
     * Generates a unique user email to prevent collisions
     */
    static generateUser() {
        return {
            firstName: faker.person.firstName(),
            lastName: faker.person.lastName(),
            email: `test.auto.${faker.string.alphanumeric(5)}.${Date.now()}@kona.ai`, // Guaranteed unique
            phone: faker.phone.number(),
            jobTitle: faker.person.jobTitle()
        };
    }

    /**
     * Generates a unique project name
     */
    static generateProject() {
        return {
            name: `AutoProject_${faker.commerce.productAdjective()}_${Date.now()}`,
            description: faker.lorem.sentence(),
            budget: faker.number.int({ min: 10000, max: 500000 }).toString()
        };
    }

    /**
     * Generates a random company name
     */
    static generateClient() {
        return {
            companyName: `${faker.company.name()} ${Date.now()}`,
            address: faker.location.streetAddress(),
            city: faker.location.city(),
            zip: faker.location.zipCode()
        };
    }
}
