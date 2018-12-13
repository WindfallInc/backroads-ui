## Preprocessing

We use LESS. You can use [Code Kit](https://codekitapp.com/). If it's a Laravel Project, you should use [Laravel Mix](https://laravel.com/docs/5.7/mix).

## Compiling & Setup

If it's a Laravel project, you should be using [Laravel Mix](https://laravel.com/docs/5.7/mix) to compile assets. When you start a new project, you should copy the `less` directory in the (Orca)[#] repository into your `resources/assets` directory and edit `webpack.mix.js` to match the code below.

```js

let mix = require('laravel-mix');

/*
 |--------------------------------------------------------------------------
 | Mix Asset Management
 |--------------------------------------------------------------------------
 |
 | Mix provides a clean, fluent API for defining some Webpack build steps
 | for your Laravel application. By default, we are compiling the Sass
 | file for the application as well as bundling up all the JS files.
 |
 */

mix.js('resources/assets/js/app.js', 'public/js')
   .less('resources/assets/less/app.less', 'public/css');

```

### .component and .component-element

```html
<div class="news">
```

- A single reusable component or pattern
- Children are separated with `_`
- All lowercase, can contain `-` in name
- Avoid more than 3 levels deep

```css

.news {
     … 
    .news_story {
             … 
        .publish-date {
             … 
        }
    }
}

```

```html
<div class="news">
    <div class="news_item">
        <div class="publish-date">
```     

Be descriptive with component elements. Consider `class="news_story"` instead of `class="news_item"`

```html
<div class="news">
    <div class=".news_story">
```   

You can use plurals & singulars for readability. Consider `class="member"` instead of `class="members__member"`

```html
<div class="members">
    <div class="member">
```   

### .-modifier

```html
<div class="button -rounded -active">
```

```css
.button {
    .-rounded {
        …  
    }

    .-active {
        …
    }
}
```

- A modifier changes only simple properties of a component, or adds a property
- Modifiers are **always tied** to a component and don't work on their own. It's okay to write "global" modifier selectors, they need to be in the `modifiers.less` directory.
- Multiple modifiers are possible. Each modifier is responsible for a property: `class="alert -success -rounded -large"`. If you keep using these modifiers together, consider a **variation** (see below)
- Since modifiers have a single responsibility, the order in HTML or CSS shouldn't matter

### .component--variation

```html
<div class="alert--success">
```

```css
.alert--success {
    .alert;
    …
    
    /* Variations */
    .-success;
    .-rounded;
    .-large;
}
```

- A variation adds more than one properties at once to a class, and acts as a shorthand for multiple modifiers often used together
- It's used stand-alone without the need to use the base class `button`
- Even variations should be generic and reusable if possible: `class="alert--success"` is better than `class="partner--saved"`

### .-helper-property

```html
<div class="-align-right">
<div class="-visibility-hidden">
<div class="-text-ellipsis">
<div class="-margin-top">
```

- Reusable utility classes throughout the entire project like modifiers that are often used.
- Prefixed by type (= the property that will be effected)
- Each helper class is responsible for a well-defined set of properties.

## DOM structure 

- All styling is done by classes (except for HTML that is out of our control IE: dynamic image backgrounds.)
- Avoid #id's for styling
- Make elements easily reusable, moveable in a project, or between projects
- Avoid multiple components on 1 DOM-element. Break them up.

```html
<!-- Try to avoid, news padding or margin could break the grid--> 
<div class="three columns news">
    …
</div>    

<!-- More flexible, readable & moveable -->
<div class="three columns">
    <article class="news">
        …
    </article>
</div>   
```

Tags are interchangeable since styling is done by class.

```html
<!-- All the same -->
<div class="article">
<section class="article">
<article class="article">
```

Html tags that are out of control (eg. the output of an editor) are scoped by the component.

```html
<div class="article">
    <!-- custom html output -->
</div>    
```

```css
.article {
    /* Tag instead of class here */
    & h2 {
        …
    }

    & p {
        …
    }    
}
```

### Class order

```html
<div class="component -modifier -helper">
```

Visual class grouping can be done with `… | …`:

```html
<div class="component | -modifier | -helper">
```

## Code style

Position and Display properties should always be listed first within a rule set.

```css

.item {
    position: fixed;
    display: block;
}

```

Mixins should always be listed last, unless the mixin contains position or display properties.

```css

.item {
    position: fixed;
    display: block;
    -rounded;
    -transition;
    -shadow;
}

```

If mixins contain position or display properties, the modifier name should match be the start with the property name and the the value `.-name-value`.

```css

.-display-flex {
    display: -webkit-box;
    display: -webkit-flex;
    display: -ms-flexbox;
    display: flex;
}

.item {
    -display-flex;
}

```

## File structure

The `less` directory in Orca is structured like this:

### Base Directory

The `base` directory contains the twelve column grid and css reset files for the framework. These are called into the `base.less` file.

```
|-- base
|--- grid.less
|--- reset.less

```
### Components Directory

The `components` directory contains optional styles that can be added to the framework files for the framework. To start, it contains a flex grid, forms styling and table styling. Added libraries should be added to this directory.

```
|-- components
|--- flex.less
|--- forms.less
|--- tables.less
```

### app.less File

The `app.less` file is a list of included `.less` files and media queries. There shouldn't be any styles written here.

```
|-- app.less
```

### Required Files
The remainder of the files are required for the framework to compile. `options.less` is where required variables, colors and fonts are set. `modifiers.less` is where modifying mixins are set. Mobile styles go into `mobile.less` and all project-specific styles go into `style.less`.

```
|-- base.less
|-- mobile.less
|-- modifiers.less
|-- options.less
|-- style.less
```
