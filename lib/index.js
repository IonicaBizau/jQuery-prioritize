(function ($) {
    $.fn.oldOn = $.fn.on;
    $.fn.on = function(events, selector, options, handler) {
        var $self = this;

        // Normalize the arguments the same way jQuery does
        // (shorthands like .click(fn) call .on(name, null, fn))
        if (options == null && handler == null) {
            // events, handler
            handler = selector;
            options = selector = undefined;
        } else if (handler == null) {
            if (typeof selector === "string") {
                // events, selector, handler
                handler = options;
                options = undefined;
            } else {
                // events, options, handler
                handler = options;
                options = selector;
                selector = undefined;
            }
        }

        if (selector === null) {
            selector = undefined;
        }

        // some checks
        if (options == null) {
            options = {
                priority: getPriorityFor($self, events)[events] || 1
            };
        } else if (options.constructor == Number) {
            options = {
                priority: options
            };
        } else if (options.constructor == Object) {
            options = JSON.parse(JSON.stringify(options));
            if (!options.hasOwnProperty("priority")) {
                options.priority = getPriorityFor($self, events)[events] || 1
            }
        } else {
            throw new Error("options must be an object.");
        }

        this.oldOn(events, selector, options, handler);

        // sort again by priority
        this.each(function () {
            var selfEvents = $._data(this).events;
            for (var ev in selfEvents) {
                selfEvents[ev].sort(function (e1, e2) {
                    return getPriority(e1) - getPriority(e2);
                });
            }
        });

        return this;
    }

    /*
     *  Get the priority of a handler object
     * */
    function getPriority (handleObj) {
        return (handleObj.data && handleObj.data.priority) || 0;
    }

    /*
     *  Get a good priority
     * */
    function getPriorityFor ($el, evs) {

        if (typeof evs === "string") {
            evs = evs.split(" ");
        }

        var priorities = {};

        for (var i = 0; i < evs.length; ++i) {
            var cEv = evs[i];
            var elEvs = $el[0] && $._data($el[0]).events;

            if (!elEvs) {
                priorities[cEv] = 0;
                continue;
            }

            var cEvEvs = elEvs[cEv];
            if (!cEvEvs || !cEvEvs.length) {
                priorities[cEv] = 0;
                continue;
            }

            priorities[cEv] = getPriority(cEvEvs[cEvEvs.length - 1]) + 1;
        }

        return priorities;
    }
})($);
