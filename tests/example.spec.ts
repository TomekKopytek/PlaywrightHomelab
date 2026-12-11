import { test, expect } from '@playwright/test';
import { SauceDemoPOM } from '../pages/SauceDemoPOM';

let loginPage: SauceDemoPOM;

test.beforeEach(async ({page})=> {
  loginPage = new SauceDemoPOM(page)
  await loginPage.goto()
})

test("user can log in with valid credentials", async ({page}) => {
  await loginPage.login('standard_user', 'secret_sauce');
  await expect(page).toHaveURL("https://www.saucedemo.com/inventory.html")
})

test("User cannot log in with invalid credentials", async ({page}) => {
  await loginPage.login('invalid_user','secret_sauce')
  await expect(page.getByText("Epic sadface: Username and password do not match any user in this service")).toBeVisible();
  await expect(page).toHaveURL("https://www.saucedemo.com/");
})

test("User can log out successfully", async ({page}) => {
  await loginPage.login('standard_user','secret_sauce')
  await loginPage.logout()
  await expect(page).toHaveURL("https://www.saucedemo.com/");
})

test("User can add items to the cart", async ({page}) => {
  await loginPage.login('standard_user','secret_sauce')
  await page.getByRole("button", {name: "Add to Cart"}).first().click();
  await expect(page.getByRole("button", {name: "Cart, 1 items"})).toHaveCount(1);
})

test("User  cannot log in with no fields filled", async ({page})=> {
  await loginPage.login('','')
  await expect(page.getByText("Epic sadface: Username is required")).toBeVisible()
  await expect(page).toHaveURL("https://www.saucedemo.com/")
})

test("User cannot log in without username filled", async ({page}) =>{
  await loginPage.login('','secret_sauce')
  await expect(page.getByText("Epic sadface: Username is required")).toBeVisible()
  await expect(page).toHaveURL("https://www.saucedemo.com/")
})

test("User cannot log in without password filled", async ({page}) =>{
  await loginPage.login('standard_user','')
  await expect(page.getByText("Password is required")).toBeVisible()
  await expect(page).toHaveURL("https://www.saucedemo.com/")
})

test("User can order an item successfully", async ({page}) => {
  await loginPage.login('standard_user','secret_sauce')
  await page.getByRole("button", {name: "Add to Cart"}).first().click();

  let cartState = await page.getByRole("button", {name: "Cart, 1 items"})
  await expect(cartState).toHaveCount(1);

  await page.getByRole("button", {name: "Cart, 1 items"}).click();
  await expect(page).toHaveURL("https://www.saucedemo.com/cart.html");
  await expect(page.locator('[data-test="item-quantity"]')).toHaveText("1");
  await page.getByRole("button", {name: "Checkout"}).click();

  let firstName = await page.getByRole("textbox", {name: "First Name"});
  let lastName =  await page.getByRole("textbox", {name: "Last Name"});
  let postalCode = await page.getByRole("textbox", {name: "Postal Code"});

  await firstName.fill("John");
  await lastName.fill("Doe");
  await postalCode.fill("12345");

  await page.getByRole("button", {name: "Continue"}).click();

  let checkoutText = await page.locator('[data-test="title"]')
  await expect(checkoutText).toHaveText("Checkout: Overview")

  await page.getByRole("button", {name : "Finish"}).click()
  await expect(page).toHaveURL("https://www.saucedemo.com/checkout-complete.html")

  let checkoutSuccessText = await page.locator('[data-test="complete-header"]')
  await expect(checkoutSuccessText).toBeVisible()
  await expect(checkoutSuccessText).toHaveText("Thank you for your order!")
  await page.locator('[data-test="back-to-products"]').click()
  await expect(page).toHaveURL("https://www.saucedemo.com/inventory.html")
  await expect(page.locator('[data-test="shopping-cart-link"]')).toHaveText("")
})