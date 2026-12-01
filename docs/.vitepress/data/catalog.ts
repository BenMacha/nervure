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
  ]],
  ['Finance', 'finance', [
    ['candlestick', 'Candlestick chart', 'Open, high, low and close of each period, with volume and moving averages.', 'Stock, currency and crypto prices.'],
    ['ohlc', 'OHLC bar chart', 'The four prices of a period on a thin bar.', 'Prices over many periods, with less ink than candles.'],
    ['heikinashi', 'Heikin-Ashi chart', 'Candles smoothed by the ones before them.', 'Reading a trend without its noise.'],
    ['kagi', 'Kagi chart', 'A line that turns only when prices come back far enough; thick above the last high, thin below the last low.', 'Trends and reversals of a price, without the noise of small moves.'],
    ['renko', 'Renko chart', 'A brick each time the price moves by a fixed amount.', 'Price moves, whatever the time they take.'],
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
  ]],
  ['Time', 'time', [
    ['stream', 'Stream graph', 'Layers that swell and shrink around a middle.', 'How a mix changes over time.'],
    ['horizon', 'Horizon chart', 'Many long series, each in a thin folded strip.', 'Dozens of series on one screen.'],
    ['calendar', 'Calendar heatmap', 'A square for each day.', 'Habits and activity over a year.'],
    ['timeline', 'Gantt chart', 'Bars on a calendar.', 'Plans, phases and bookings.'],
    ['events', 'Event timeline', 'Dates along a line.', 'A history in a few moments.'],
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
  ]],
  ['Grids', 'grids', [
    ['heatmap', 'Heatmap', 'A colour for each row and column.', 'Days and hours, products and regions.'],
    ['punchcard', 'Punch card', 'A circle for each row and column.', 'When things happen.'],
    ['hexmap', 'Hexagon map', 'Hexagons as tiles, with their value.', 'Maps where each place counts the same.'],
    ['triangles', 'Triangle grid', 'Triangles up and down, as dark as their value.', 'Many small values, as a pattern.'],
    ['wordcloud', 'Word cloud', 'Words as large as their weight.', 'A first look at a text.'],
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
