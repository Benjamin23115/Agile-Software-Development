/// <reference types="cypress" />

describe("Mock tests for location filtering", () => {
  it("category filtering", () => {
    cy.visit("http://localhost:5173/login");

    cy.get("#guest_btn").click();

    cy.visit("http://localhost:5173/main/all_locations");
    cy.get("#filter_btn").click();
    cy.get("#Restaurant_btn").click();
    cy.get("#filter_apply_btn").click();

    cy.get(".location-item").should("have.length", 2);

    cy.get("#filter_btn").click();
    cy.get("#Gym_btn").click();
    cy.get("#filter_apply_btn").click();

    cy.get(".location-item").should("have.length", 2);

    cy.get("#filter_btn").click();
    cy.get("#Workspace_btn").click();
    cy.get("#filter_apply_btn").click();

    cy.get(".location-item").should("have.length", 2);

    cy.get("#filter_btn").click();
    cy.get("#All_btn").click();
    cy.get("#filter_apply_btn").click();

    cy.get(".location-item").should("have.length", 6);

  })

  it("searching", () => {
    cy.visit("http://localhost:5173/login");

    cy.get("#guest_btn").click();

    cy.visit("http://localhost:5173/main/all_locations");

    cy.get("#search_input").type("La Tavola");
    cy.get(".location-item").should("have.length", 1);

    cy.get("#search_input").clear();

    cy.get("#search_input").type("La Tavolaaaar");
    cy.get(".location-item").should("have.length", 0);

    cy.get("#search_input").clear();

    cy.get("#search_input").type("la tavola");
    cy.get(".location-item").should("have.length", 1);
  })
});
