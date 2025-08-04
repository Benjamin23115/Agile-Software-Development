/// <reference types="cypress" />

describe("Mock tests for user checking", () => {
  it("valid login", () => {
    cy.intercept('GET', "https://tmpaddres.com/checkUser*", {
      statusCode: 200,
      body: {valid: true }
    }).as('test_user');

    cy.visit("http://localhost:5173/login");

    cy.get('input[name="username"]').type("test_user");
    cy.get('input[name="password"]').type("correct_password");
    cy.get('#login').submit();

    cy.wait("@test_user");

    cy.url().should('include', '/main/home');
  })

  it("invalid login", () => {
    cy.intercept('GET', "https://tmpaddres.com/checkUser*", {
      statusCode: 200,
      body: {valid: false }
    }).as('test_user');

    cy.visit("http://localhost:5173/login");

    cy.get('input[name="username"]').type("wrong_user");
    cy.get('input[name="password"]').type("wrong_password");
    cy.get('#login').submit();

    cy.wait("@test_user");

    cy.contains("Invalid username or password!").should("exist");
  })
});
