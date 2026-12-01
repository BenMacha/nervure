/** Every page of the gallery: sample, title, what it shows, when to choose it. */
export interface Entry { id: string; kind: string; title: string; what: string; when: string; family: string }
type Row = [kind: string, title: string, what: string, when: string];

const families: [string, string, Row[]][] = [
  ['Lines and bars', 'lines-bars', [
    ['line', 'Line chart', 'Values that follow one another, joined by a line.', 'Trends over time, two or three series compared.'],
    ['area', 'Area chart', 'A line filled down to zero.', 'One quantity whose total matters as much as its shape.'],
    ['steps_line', 'Step line', 'A line that jumps from one value to the next.', 'Prices, rates and stock levels that stay still between two changes.'],
    ['band', 'Range band', 'The space between a low and a high series.', 'Forecasts with their uncertainty, daily low and high.'],
    ['bar', 'Bar chart', 'One bar for each category.', 'Comparing amounts side by side.'],
    ['bar_horizontal', 'Horizontal bar chart', 'Bars that run to the right, with their names on the left.', 'Rankings, and names too long for the bottom of a chart.'],
    ['bar_grouped', 'Grouped bar chart', 'Several bars for each category.', 'Comparing two or three series category by category.'],
    ['bar_stacked', 'Stacked bar chart', 'Parts piled up into a total.', 'A total and what it is made of.'],
    ['mixed', 'Mixed chart with two axes', 'Bars on one scale and a line on another.', 'An amount and a rate in the same picture.'],
    ['log', 'Logarithmic chart', 'A scale where each step multiplies by ten.', 'Growth, and values that differ by thousands.'],
    ['sparkline', 'Sparkline', 'A line without axes, as small as a word.', 'A trend inside a table or beside a figure.'],
    ['bars3d', '3D bar chart', 'Isometric columns on a floor of rows and columns.', 'A few values on two dimensions, when the picture has to strike.'],
    // batch B
    ['bar_stacked100', '100 % stacked bar chart', 'Bars of the same height, split into shares.', 'How a mix changes from one category to the next, whatever the totals.'],
    ['facet', 'Small multiples', 'The same small chart for each group, on one scale.', 'Comparing the shape of many series without a tangle of lines.'],
  ]],
  ['Shares', 'shares', [
    ['pie', 'Pie chart', 'Slices of a whole.', 'Two to five shares that add up to a total.'],
    ['donut', 'Donut chart', 'A pie with room for a figure in the middle.', 'Shares, with their total in the hole.'],
    ['treemap', 'Treemap', 'Rectangles as large as their value.', 'Many shares in little room.'],
    ['pack', 'Packed bubbles', 'Circles gathered around the largest.', 'Shares when their order matters more than their exact size.'],
    ['waffle', 'Waffle chart', 'A hundred small squares shared between categories.', 'Percentages that everybody can count.'],
    ['marimekko', 'Marimekko chart', 'Stacked columns as wide as their total.', 'Market size and market share together.'],
    ['sunburst', 'Sunburst chart', 'Rings of slices, from the centre to the leaves.', 'A hierarchy and the weight of each branch.'],
    ['icicle', 'Icicle chart', 'A hierarchy in columns of blocks.', 'Deep hierarchies, with names that can be read.'],
    ['venn', 'Venn diagram', 'Circles that overlap as much as their sets.', 'What two or three groups have in common.'],
    ['pictogram', 'Pictogram', 'Small figures, each worth the same amount.', 'Numbers of people or things, for a wide audience.'],
    // batch D
    ['circlepack', 'Circle packing', 'Circles inside circles; a click zooms into a group.', 'A hierarchy of sizes, explored level by level.'],
  ]],
  ['Finance', 'finance', [
    ['candlestick', 'Candlestick chart', 'Open, high, low and close of each period, with volume and moving averages.', 'Stock, currency and crypto prices.'],
    ['ohlc', 'OHLC bar chart', 'The four prices of a period on a thin bar.', 'Prices over many periods, with less ink than candles.'],
    ['heikinashi', 'Heikin-Ashi chart', 'Candles smoothed by the ones before them.', 'Reading a trend without its noise.'],
    ['kagi', 'Kagi chart', 'A line that turns only when prices come back far enough; thick above the last high, thin below the last low.', 'Trends and reversals of a price, without the noise of small moves.'],
    ['renko', 'Renko chart', 'A brick each time the price moves by a fixed amount.', 'Price moves, whatever the time they take.'],
    // batch C: finance
    ['pointfigure', 'Point and figure chart', 'Columns of X while the price rises by a box, of O while it falls; a new column after a move back of several boxes.', 'Support, resistance and breakouts, without time or small moves.'],
    ['depth', 'Market depth chart', 'Bids and asks added up from the mid price outwards, as two steps.', 'Order books: where buyers and sellers wait, and how thin the market is.'],
    ['volumeprofile', 'Volume profile', 'Prices with the volume traded at each level on the side, and the busiest level marked.', 'Finding the prices where most of the trading happened.'],
    ['drawdown', 'Drawdown chart', 'How far a price or a portfolio stands below its last peak, with the deepest fall marked.', 'The risk of a fund or a strategy, and how long it took to recover.'],
    ['returns', 'Monthly returns', 'Years by months, green above zero and red below, with the return of each year.', 'Performance reports of a fund, a portfolio or a strategy.'],
  ]],
  ['Distribution', 'distribution', [
    ['histogram', 'Histogram', 'How many values fall in each interval, with their density.', 'The shape of a large sample.'],
    ['boxplot', 'Box plot', 'Median, quartiles, whiskers and outliers.', 'Comparing several samples at a glance.'],
    ['violin', 'Violin plot', 'The density of each sample, mirrored.', 'Samples with more than one peak.'],
    ['beeswarm', 'Beeswarm plot', 'Every value as a point, none over another.', 'Small samples, where each value counts.'],
    ['ridgeline', 'Ridgeline plot', 'Densities one above the other.', 'How a distribution changes between groups or months.'],
    ['errorbar', 'Error bars', 'A value and its interval.', 'Measures with their uncertainty.'],
    ['hexbin', 'Hexagonal bins', 'A cloud of points counted in hexagons.', 'Thousands of points that would cover one another.'],
    ['scatter', 'Scatter and bubble chart', 'Points on two axes, with a size and a group.', 'The link between two measures.'],
    ['ternary', 'Ternary plot', 'Three shares of a whole, in a triangle.', 'Mixtures: soils, alloys, votes between three parties.'],
    // batch B
    ['barcode', 'Barcode plot', 'One thin tick for each value, a row for each group.', 'Where values gather and where they are rare, in little room.'],
    // Batch A: distribution and statistics.
    ['density', 'Density plot', 'Smooth curves of where the values gather, one per group.', 'Comparing the shape of two or three samples on one axis.'],
    ['ecdf', 'Cumulative distribution', 'For each value, the share of the sample at or below it.', 'Reading medians and percentiles, and comparing samples without bins.'],
    ['qq', 'Q-Q plot', 'Sorted values against those of a normal distribution, with the line they would follow.', 'Checking whether a sample is normal, skewed or has heavy tails.'],
    ['raincloud', 'Raincloud plot', 'Half a violin, a box and every value, for each group.', 'Showing the shape, the summary and the raw data at once.'],
    ['wilkinson', 'Dot plot', 'Each value as a dot, piled up in stacks.', 'Small samples, where people should count the values.'],
    ['strip', 'Strip plot', 'Every value of each category, spread a little sideways, with the median.', 'Small samples per group, without hiding a single value.'],
    ['contour', 'Density contours', 'Lines around the places where points crowd together.', 'Clouds of many points, and finding their centres.'],
    ['regression', 'Regression line', 'Points with the line that fits them best, its band of confidence and R².', 'Showing how much one measure follows another.'],
    ['fan', 'Fan chart', 'A history, then a forecast whose bands widen with time.', 'Forecasts of sales, prices or rates, with how sure they are.'],
    ['bubble', 'Bubble chart', 'Points on two axes, sized by a third value, with names and groups.', 'Comparing a few items on three measures at once.'],
  ]],
  ['Comparison', 'comparison', [
    ['lollipop', 'Lollipop chart', 'A thin stem and a dot.', 'Many categories with close values.'],
    ['dumbbell', 'Dumbbell chart', 'Two values joined by a line.', 'Before and after, men and women, plan and result.'],
    ['bullet', 'Bullet chart', 'A value, its target and bands of quality.', 'Goals, in the room of a line of text.'],
    ['slope', 'Slope chart', 'Two columns joined by straight lines.', 'What rose and what fell between two dates.'],
    ['bump', 'Bump chart', 'Ranks over time.', 'Who overtook whom.'],
    ['pareto', 'Pareto chart', 'Bars from the largest, and their running share.', 'Finding the few causes of most problems.'],
    ['likert', 'Likert chart', 'Answers on both sides of a middle.', 'Surveys with a scale of agreement.'],
    ['population', 'Population pyramid', 'Two sets of bars back to back.', 'Ages of men and women, imports and exports.'],
    ['progress', 'Progress bars', 'How much of each goal is done.', 'Tasks, quotas and levels.'],
    ['parallel', 'Parallel coordinates', 'One line for each item, across several axes.', 'Comparing items on many measures.'],
    ['waterfall', 'Waterfall chart', 'Gains and losses between two totals.', 'Explaining a profit, a budget or a head count.'],
    ['kpi', 'Key figure', 'A figure, its change and its trend.', 'The top of a dashboard.'],
    // batch B
    ['diverging', 'Diverging bar chart', 'Bars that go left or right of a middle.', 'Gains and losses, above and below a target, agree and disagree.'],
    ['range', 'Range bar chart', 'A floating bar from the lowest to the highest value, with a mark for today.', 'Temperatures, prices and salaries: a span and where we stand in it.'],
    ['cleveland', 'Cleveland dot plot', 'One or two dots for each row, sorted.', 'Ranking many items, or showing before and after with less ink than bars.'],
    ['scorecard', 'Scorecard', 'Names, figures, bars and arrows in a table.', 'A short list of results and how each one changed.'],
    ['nested', 'Nested bar chart', 'A narrow bar for the result inside a wide one for the target.', 'Actual against plan, month by month.'],
  ]],
  ['Time', 'time', [
    ['stream', 'Stream graph', 'Layers that swell and shrink around a middle.', 'How a mix changes over time.'],
    ['horizon', 'Horizon chart', 'Many long series, each in a thin folded strip.', 'Dozens of series on one screen.'],
    ['calendar', 'Calendar heatmap', 'A square for each day.', 'Habits and activity over a year.'],
    ['timeline', 'Gantt chart', 'Bars on a calendar.', 'Plans, phases and bookings.'],
    ['events', 'Event timeline', 'Dates along a line.', 'A history in a few moments.'],
    // batch C: time
    ['spiral', 'Time spiral', 'One turn for each year, so that the same months line up.', 'Seasons and cycles over several years.'],
    ['gantt', 'Gantt chart with dependencies', 'Tasks on a calendar, arrows to the tasks that wait for them, milestones, progress and today.', 'Project plans where the order of the work matters.'],
    ['milestones', 'Milestone timeline', 'Dates down a line, with a card on one side then the other.', 'The story of a project or a company, in a few steps.'],
    ['clock', '24-hour clock chart', 'A bar for each hour around a clock face, with a second series beside it.', 'When things happen in a day: visits, calls, energy use.'],
    // Batch E
    ['weather', 'Weather forecast', 'Days or hours with a drawn sky, the highs and lows, and the chance of rain.', 'Forecasts, and the weather of an event or a trip.'],
    ['moon', 'Moon phases', 'A month of drawn moons, computed from the dates, with the new and full moons.', 'Calendars, tides, gardening, night events.'],
  ]],
  ['Circles and gauges', 'circles', [
    ['radar', 'Radar chart', 'Several criteria around a centre.', 'Profiles of two or three items.'],
    ['rose', 'Nightingale rose chart', 'Petals of the same angle, as large as their value.', 'Months, directions, and other things that turn.'],
    ['radialbar', 'Radial bar chart', 'Bars bent around a circle.', 'A few percentages, with style.'],
    ['polar', 'Polar chart', 'A line around a dial.', 'Hours of the day, directions of the wind.'],
    ['chord', 'Chord diagram', 'Ribbons between the arcs of a circle.', 'Exchanges between places, in both directions.'],
    ['gauge', 'Gauge chart', 'One value on a half circle, with a target.', 'A single goal.'],
    ['speedometer', 'Speedometer chart', 'A needle over coloured zones.', 'A value that is good, fair or bad.'],
    ['liquid', 'Liquid gauge', 'A vessel that fills, with a moving surface.', 'Levels: tanks, batteries, goals.'],
    ['thermometer', 'Thermometer chart', 'A column that rises in a tube.', 'Temperatures and fundraising.'],
    // batch B
    ['circularbar', 'Circular bar chart', 'Bars that radiate from a ring.', 'Many categories, with style, when a ranking is not the point.'],
    // Batch E
    ['battery', 'Battery level', 'Batteries filled to their charge, red when low, with a bolt when they charge.', 'Devices, vehicles and stocks that run down.'],
  ]],
  ['Flows and networks', 'flows', [
    ['sankey', 'Sankey diagram', 'Ribbons as wide as what flows through them.', 'Money, energy or visitors from step to step.'],
    ['pipeline', 'Pipe chart', 'Pipes that narrow, leaks included, with a moving flow.', 'A process that loses something on the way.'],
    ['funnel', 'Funnel chart', 'Steps that shrink, with the share that remains.', 'Conversion rates.'],
    ['tunnel', 'Tunnel chart', 'Steps seen one inside the other.', 'A funnel in little height.'],
    ['network', 'Network graph', 'Nodes spread by forces, and their links.', 'Who is linked to whom.'],
    ['arc', 'Arc diagram', 'Names on a line, joined by arcs.', 'Links between things that have an order.'],
    // batch D
    ['alluvial', 'Alluvial diagram', 'Stages in columns, and ribbons that show how the same items change category.', 'Customers moving between plans, voters between parties, from year to year.'],
    ['adjacency', 'Adjacency matrix', 'A network as a grid: a coloured cell for each link.', 'Dense networks, where lines would tangle.'],
  ]],
  ['Diagrams', 'diagrams', [
    ['flowchart', 'Flowchart', 'Boxes and arrows, laid out for you.', 'Processes and decisions.'],
    ['orgchart', 'Organisation chart', 'People or teams from the top down; branches fold.', 'Who works with whom.'],
    ['mindmap', 'Mind map', 'Ideas that branch from a centre.', 'Plans, lessons, notes of a meeting.'],
    ['sequence', 'Sequence diagram', 'Messages between actors, in order.', 'Describing an exchange between programs.'],
    ['er', 'Entity relationship diagram', 'Tables, their fields and their links.', 'Documenting a database.'],
    ['tree', 'Radial tree', 'A hierarchy around its root; branches fold.', 'Wide trees in a square room.'],
    ['dendrogram', 'Dendrogram', 'A hierarchy from left to right.', 'Classifications and families.'],
    ['quadrant', 'Quadrant chart', 'Four zones and the points that fall in them.', 'Priorities, SWOT, effort against value.'],
    ['fishbone', 'Fishbone diagram', 'Causes along the bones of a problem.', 'Finding why something went wrong.'],
    ['cycle', 'Cycle diagram', 'Steps that come back to the first.', 'Plan, do, check, act.'],
    ['triangle', 'Pyramid diagram', 'Levels of a triangle.', 'Needs, strategies, layers of a system.'],
    ['kanban', 'Kanban board', 'Columns of cards, with the work allowed in each column.', 'Where the work stands, and where it piles up.'],
    ['steps', 'Step diagram', 'Arrows one after the other, done or to do.', 'Where you are in a process.'],
    // batch D
    ['tidytree', 'Tidy tree', 'A hierarchy from left to right, packed close; branches fold.', 'Large trees, opened one branch at a time.'],
    ['swimlane', 'Swimlane diagram', 'Steps in the band of the person who does them, joined by arrows.', 'Who does what, and when the work changes hands.'],
    ['journey', 'Customer journey map', 'Stages, what the customer meets, and how they feel at each step.', 'Finding where customers are let down.'],
    ['pyramid', 'Pyramid of levels', 'Levels from a narrow top to a wide base, with their value and share.', 'Customer levels, sales stages, needs.'],
    ['decision', 'Decision tree', 'Choices, chances and outcomes, with the best path in bold.', 'Comparing options whose result is uncertain.'],
    ['roadmap', 'Product roadmap', 'Work on periods, by theme and by status, with today marked.', 'Sharing what is done, under way and planned.'],
    ['swot', 'SWOT analysis', 'Strengths, weaknesses, opportunities and threats in four boxes.', 'A strategy meeting, a plan, a pitch.'],
    ['wbs', 'Work breakdown structure', 'A project cut into parts and sub-parts, with their codes.', 'Planning a project and sharing out the work.'],
  ]],
  ['Grids', 'grids', [
    ['heatmap', 'Heatmap', 'A colour for each row and column.', 'Days and hours, products and regions.'],
    ['punchcard', 'Punch card', 'A circle for each row and column.', 'When things happen.'],
    ['hexmap', 'Hexagon map', 'Hexagons as tiles, with their value.', 'Maps where each place counts the same.'],
    ['triangles', 'Triangle grid', 'Triangles up and down, as dark as their value.', 'Many small values, as a pattern.'],
    ['wordcloud', 'Word cloud', 'Words as large as their weight.', 'A first look at a text.'],
    // batch B
    ['bubblematrix', 'Bubble matrix', 'Circles as large as their value, in rows and columns.', 'Two dimensions crossed, when sizes speak better than colours.'],
  ]],
  ['Sport', 'sport', [
    ['pitch', 'Football pitch and line-up', 'Two teams on a ground, by formation, and the path of the ball. Handball and basketball too.', 'Line-ups, tactics and match reports.'],
    ['circuit', 'Race circuit', 'Runners that move along a track, with their gaps.', 'Motor races, running, cycling, sales contests.'],
    ['bracket', 'Tournament bracket', 'Matches round after round, to the final.', 'Cups and knock-out games.'],
    ['podium', 'Podium', 'First, second and third, with pictures.', 'Results and prizes.'],
    ['ranking', 'Top 5, top 10', 'A ranking with pictures, figures and changes of rank.', 'Best players, products, advisers.'],
    ['barrace', 'Bar chart race', 'Bars that overtake one another year after year.', 'How a ranking changed over time.'],
    // Batch E
    ['league', 'League table', 'Rank, games, goals, points and the last results of each team, with the zones of the table.', 'Championships, leagues and sales contests.'],
  ]],
  ['Health', 'health', [
    ['body', 'Human body', 'Figures on the organs of a body.', 'Check-ups and lessons. It explains; it is not a medical tool.'],
    ['organ', 'Organ', 'A heart that beats, lungs that breathe, with a figure.', 'Vital signs and lessons.'],
    ['ecg', 'Heartbeat trace', 'A trace on paper, at the rate you give.', 'Heart rates, and live signals.'],
    // Batch E
    ['rings', 'Activity rings', 'Rings that close when a goal is reached, with a second lap beyond it.', 'Daily goals: moving, exercise, steps, sales.'],
    ['hypnogram', 'Sleep stages', 'The stages of a night as steps, with the time spent in each.', 'Sleep trackers and health reports.'],
  ]],
  ['Places', 'places', [
    ['floorplan', 'Floor plan', 'The rooms of a home, at scale, with their area.', 'Real estate, offices and shops.'],
    ['building', 'Building', 'Floors and units, by state.', 'Homes for sale, hotel rooms, beds, parking.'],
    ['tables', 'Table plan', 'Tables of a room and their seats, by state.', 'Restaurants, weddings, classrooms.'],
    ['parliament', 'Parliament chart', 'Seats in half circles.', 'Elections, votes, boards.'],
    // Batch E
    ['seatmap', 'Seat map', 'Seats of a plane, a cinema or a theatre, by state and price.', 'Booking seats and showing what is left.'],
    ['elevation', 'Elevation profile', 'The height of a route along its length, coloured by slope, with its peaks and passes.', 'Hikes, bike rides, races and roads.'],
    // Places
    ['metro', 'Transit map', 'Lines through their stations on a clean grid, with the interchanges where they meet.', 'Metro, tram and bus networks, and any map of lines and stops.'],
    ['departures', 'Departures board', 'Times, destinations, platforms and delays, on a board that flips row by row.', 'Stations, airports, bus stops and any screen of what leaves next.'],
    ['busline', 'Bus line strip', 'The stops of one line in a row, the load on board between them, and where the bus is.', 'Bus and tram lines, school runs and deliveries.'],
    ['isochrone', 'Travel time rings', 'Rings of minutes around a starting point, and the places each one reaches.', 'Commutes, where to live, and the reach of a shop or a station.'],
    ['wayfinding', 'Route steps', 'The steps of a way on foot, a turn and a distance each, and where you are.', 'Stations, airports, hospitals and campuses.'],
    ['train', 'Train crowding', 'The cars of a train along its platform, by how full they are, and where to wait.', 'Station screens and travel apps.'],
    ['marey', 'Train graph', 'Stations down the side and time across: one line for each train, steep when it is fast.', 'Timetables, and where trains meet or overtake.'],
  ]],
  // Batch E
  ['Maps', 'maps', [
    ['cartogram', 'Dorling cartogram', 'Each place becomes a circle as large as its value, near its true position, none over another.', 'Populations, votes and sales by country, where large places would hide small ones.'],
    ['bubblemap', 'Proportional symbol map', 'Circles as large as their value, on a pale map.', 'Amounts by city or by site.'],
    ['globe', 'Globe', 'The Earth as a ball that turns when you drag it, with values, points and routes.', 'Flights, trade and anything seen from far away.'],
  ]],
];

export const catalog: Entry[] = families.flatMap(([family, , rows]) => rows.map(([kind, title, what, when]) => ({ id: title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, ''), kind, title, what, when, family })));
export const groups = families.map(([name, id]) => ({ name, id, entries: catalog.filter((e) => e.family === name) }));
/** A seed that shows each sample well. */
export const seedOf = (kind: string): number => ({ scatter: 5, kpi: 6, horizon: 7, rose: 7, sankey: 3, bump: 3, pipeline: 5, line: 6, organ: 4, pitch: 4, area: 9, quadrant: 5 })[kind] ?? 4;
