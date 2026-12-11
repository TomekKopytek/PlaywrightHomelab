import  { test, expect, type Page, type Locator } from '@playwright/test';

export class SauceDemoPOM {

    //właściwości
    readonly page: Page;
    readonly userNameField: Locator;
    readonly passwordField: Locator;
    readonly loginButton: Locator;

    //konstruktor
    constructor(page: Page) {
        this.page = page;
        this.userNameField = page.getByRole("textbox", {name: "Username"});
        this.passwordField = page.getByRole("textbox", {name: "Password"});
        this.loginButton = page.getByRole("button", {name: "Login"});
    }

    //metody
    async goto() {
        await this.page.goto("https://www.saucedemo.com/")
    }

    async login(username: string, password: string) {
        await this.userNameField.fill(username)
        await this.passwordField.fill(password)
        await this.loginButton.click()
    }
    async logout() {
        await this.page.getByRole("button", {name: "Open Menu"}).click();
        await this.page.getByRole("button", {name: "Logout"}).click();
    }
}