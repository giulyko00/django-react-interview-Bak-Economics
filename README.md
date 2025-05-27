# Django React Interview
This is a basic django/react interview, with a few direct requests and a lot of freedom for adding extra features.

The assignment shouldn't take you more than one hour and a half. Feel free to add as many extra features from the extra section as you want but please try to keep the amount of time you dedicate to this interview to roughly one hour and a half, we can always discuss how you would have implemented the extras in the follow up interview.

Good luck!

# Running the project

1- Create a .env file similar to this:
```
DB_NAME=bakperformance
DB_USER=bakperformance
DB_PASSWORD=devpass
DB_HOST=db
```
2- Build the containers:
```
> docker compose up --build
```
3- Run django migrations, create a user:
```
> docker exec -ti -u 0 bakperformance-django python manage.py migrate
> docker exec -ti -u 0 bakperformance-django python manage.py createsuperuser
```
4- Start the django development server:
```
> docker exec -ti -u 0 bakperformance-django python manage.py runserver 0.0.0.0:8000
```
4b- If you prefer for the containers to just bring everything up, replace the tail command with the runserver command in Dockerfile/docker-compose.yml


# Assignment

We would like for you to create a simple app that fetches data from a django API and displays it using react.

The data to be displayed are values from different economic indicators, for a certain combination of indicator, region, industry.

For a basic first assignment, we would like for the react app to have 3 required selectors, one for Indicator, one for Region and one for Industry and after an API call to render a chart of the retrieved years for that parameters combination.

Feel free to use any react chart library, it should be a line chart where the Y axis are the values and the X axis are years.

We have provided some base models and fixtures, feel free to make any modifications you deem necessary.

For a second assignment, make only 2 of the 3 selectors required. If one of the selectors is empty, the API will return all found values for that Definition and display each one as a line in the chart. For example if only Indicator and Industry are filled, values for the selected Indicator and Industry for all Regions found will be returned by the API and one line per Region will be rendered in the line chart.


# Extra

If you have some extra time and would like to add features, some interesting ones are:

- Selectors are now multi selects and data is filtered and displayed according to that
- User login, only allow authenticated users to fetch the API (using django User's module)
- UI/UX (anything you can think of, feel free to use any styling libraries to enhance the app's visuals and feel)
- Filter by year (can be range, can be multi select of years or maybe a solution that includes both)
- Another way of visualizing the data you can think of
- Add metadata to PerformanceValue (date added, source, etc) and display it in the chart
- API tests
- Error handling

or really anything that you think might be cool to add.

# Once you are done

Please create a merge request and add Ignacio Vaggione (@iva) as a Reviewer. We will have a followup call to take a quick look at the project and ask some questions.