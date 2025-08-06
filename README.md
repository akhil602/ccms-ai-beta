# EPulseAI

# Install Angular:

Step 1: Download Node JS (18.17.1) and install

Step 2: Install Angular command globally 
        npm install -g @angular/cli

 Step 3: check Node and Angular installed or not: 
          ng version  

 Step 4: create a project using cli:
         ng new EPulseAI

 Step 5: cd EPulseAI

 Step 6: Run command
         ng serve


# Angular Material UI install

Step 1: ng add @angular/material

Step 2: The package @angular/material@16.2.1 will be installed and executed.
Would you like to proceed? Yes

Step 3: Choose a prebuilt theme name, or "custom" for a custom theme: Deep Purple

Step 4: Set up global Angular Material typography styles? (y/N) : y

Step 5: Include the Angular animations module? (Use arrow keys) : Include and enable animations

# Bootstrap install

Step 1: npm install bootstrap

Step 2: open angular.json add below:
        "styles": [              
              "./node_modules/bootstrap/dist/css/bootstrap.min.css"
            ],
            "scripts": [
              "./node_modules/bootstrap/dist/js/bootstrap.min.js"
            ]


# Chart Js install

Step 1: npm install chart.js


This project was generated with [Angular CLI](https://github.com/angular/angular-cli) version 16.2.0.

## Development server

Run `ng serve` for a dev server. Navigate to `http://localhost:4200/`. The application will automatically reload if you change any of the source files.

## Code scaffolding

Run `ng generate component component-name` to generate a new component. You can also use `ng generate directive|pipe|service|class|guard|interface|enum|module`.

## Build

Run `ng build` to build the project. The build artifacts will be stored in the `dist/` directory.

## Running unit tests

Run `ng test` to execute the unit tests via [Karma](https://karma-runner.github.io).

## Running end-to-end tests

Run `ng e2e` to execute the end-to-end tests via a platform of your choice. To use this command, you need to first add a package that implements end-to-end testing capabilities.

## Further help

To get more help on the Angular CLI use `ng help` or go check out the [Angular CLI Overview and Command Reference](https://angular.io/cli) page.
